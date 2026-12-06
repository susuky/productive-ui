import SwiftUI
import Foundation
import UIKit

struct Artwork: Identifiable, Codable, Equatable {
    var id = UUID().uuidString
    var title: String
    var artist: String
    var note: String
}
struct Visit: Identifiable, Codable, Equatable {
    var id = UUID().uuidString
    var title: String
    var venue: String
    var date: Date
    var note: String
    var works: [Artwork] = []
}
enum JournalRoute: Hashable, Codable {
    case visit(String)
    case work(visit: String, work: String)
}
struct WritingSelection: Codable, Equatable {
    var location: Int
    var length: Int
}
struct WritingDraft: Identifiable, Codable, Equatable {
    var id: String
    var visitID: String?
    var isWork: Bool
    var isNew: Bool
    var title: String
    var place: String
    var date: Date
    var note: String
    var selection: WritingSelection?
    var detailsExpanded: Bool?
    var focusedField: String?
    var hasContent: Bool { !title.isEmpty || !place.isEmpty || !note.isEmpty }
    static func newVisit() -> WritingDraft {
        WritingDraft(id: UUID().uuidString, visitID: nil, isWork: false, isNew: true, title: "", place: "", date: Date(), note: "")
    }
    static func newWork(in visit: Visit) -> WritingDraft {
        WritingDraft(id: UUID().uuidString, visitID: visit.id, isWork: true, isNew: true, title: "", place: "", date: visit.date, note: "")
    }
}
struct JournalData: Codable {
    var visits: [Visit] = []
    var drafts: [WritingDraft] = []
    var path: [JournalRoute] = []
    var query = ""
}
@MainActor final class JournalStore: ObservableObject {
    @Published var journal = JournalData()
    @Published var writeError: String?
    private let fileURL: URL
    private var writeURL: URL
    init() {
        let arguments = ProcessInfo.processInfo.arguments
        let folder = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        let testing = arguments.contains("--uitest")
        fileURL = folder.appendingPathComponent(arguments.contains("--uitest-failure-case") ? "afterlight-failure.json" : (testing ? "afterlight-testing.json" : "afterlight.json"))
        writeURL = fileURL
        if arguments.contains("--uitest-reset") {
            try? FileManager.default.removeItem(at: fileURL)
        }
        if let data = try? Data(contentsOf: fileURL) {
            do { journal = try JSONDecoder().decode(JournalData.self, from: data) }
            catch { writeError = "手記未能開啟，請重新開啟 app。" }
        }
        if arguments.contains("--sample-content") && journal.visits.isEmpty {
            journal.visits = Self.samples
            try? write(journal)
        }
        if arguments.contains("--uitest-write-failure") && testing {
            let blocked = folder.appendingPathComponent("blocked-write", isDirectory: true)
            try? FileManager.default.createDirectory(at: blocked, withIntermediateDirectories: true)
            writeURL = blocked
        }
    }
    private func write(_ value: JournalData) throws {
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        try encoder.encode(value).write(to: writeURL, options: .atomic)
    }
    private func keep(_ value: JournalData) -> Bool {
        do {
            try write(value)
            journal = value
            writeError = nil
            return true
        } catch {
            writeError = "未能儲存。文字仍在這裡，請重試。"
            return false
        }
    }
    func updatePath(_ path: [JournalRoute]) {
        journal.path = path
        do { try write(journal) } catch { }
    }
    func updateQuery(_ query: String) {
        journal.query = query
        do { try write(journal) } catch { }
    }
    func visit(_ id: String) -> Visit? { journal.visits.first { $0.id == id } }
    func work(_ id: String, in visitID: String) -> Artwork? {
        visit(visitID)?.works.first { $0.id == id }
    }
    func draft(for visit: Visit) -> WritingDraft {
        journal.drafts.first { $0.id == visit.id } ??
        WritingDraft(id: visit.id, visitID: nil, isWork: false, isNew: false, title: visit.title, place: visit.venue, date: visit.date, note: visit.note)
    }
    func draft(for work: Artwork, in visit: Visit) -> WritingDraft {
        journal.drafts.first { $0.id == work.id } ??
        WritingDraft(id: work.id, visitID: visit.id, isWork: true, isNew: false, title: work.title, place: work.artist, date: visit.date, note: work.note)
    }
    private func hasChanges(_ draft: WritingDraft) -> Bool {
        if draft.isWork, let parent = draft.visitID, let saved = work(draft.id, in: parent) {
            return draft.title != saved.title || draft.place != saved.artist || draft.note != saved.note
        }
        if !draft.isWork, let saved = visit(draft.id) {
            return draft.title != saved.title || draft.place != saved.venue ||
                draft.date != saved.date || draft.note != saved.note
        }
        return draft.hasContent
    }
    func remember(_ draft: WritingDraft) {
        journal.drafts.removeAll { $0.id == draft.id }
        if hasChanges(draft) { journal.drafts.append(draft) }
        do {
            try write(journal)
            writeError = nil
        } catch {
            writeError = "草稿未能儲存。請留在此頁並重試。"
        }
    }
    func discard(_ draft: WritingDraft) -> Bool {
        var next = journal
        next.drafts.removeAll { $0.id == draft.id }
        return keep(next)
    }
    func save(_ draft: WritingDraft) -> Bool {
        guard !draft.title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            writeError = draft.isWork ? "請填寫作品名稱。" : "請填寫展覽名稱。"
            return false
        }
        var next = journal
        if draft.isWork {
            guard let parent = draft.visitID, let index = next.visits.firstIndex(where: { $0.id == parent }) else { return false }
            let work = Artwork(id: draft.id, title: draft.title, artist: draft.place, note: draft.note)
            if let wi = next.visits[index].works.firstIndex(where: { $0.id == draft.id }) {
                next.visits[index].works[wi] = work
            } else {
                next.visits[index].works.append(work)
            }
            next.path = [.visit(parent), .work(visit: parent, work: work.id)]
        } else {
            let existing = next.visits.first { $0.id == draft.id }
            let visit = Visit(id: draft.id, title: draft.title, venue: draft.place, date: draft.date, note: draft.note, works: existing?.works ?? [])
            if let index = next.visits.firstIndex(where: { $0.id == draft.id }) {
                next.visits[index] = visit
            } else {
                next.visits.insert(visit, at: 0)
            }
            next.path = [.visit(visit.id)]
        }
        next.drafts.removeAll { $0.id == draft.id }
        return keep(next)
    }
    var chronologicalVisits: [Visit] {
        let calendar = Calendar.current
        return journal.visits.enumerated().sorted { left, right in
            let leftDay = calendar.startOfDay(for: left.element.date)
            let rightDay = calendar.startOfDay(for: right.element.date)
            if leftDay == rightDay { return left.offset < right.offset }
            return leftDay > rightDay
        }.map(\.element)
    }
    var filteredVisits: [Visit] {
        let query = journal.query.trimmingCharacters(in: .whitespacesAndNewlines)
        let visits = chronologicalVisits
        if query.isEmpty { return visits }
        return visits.filter { visit in
            ([visit.title, visit.venue, visit.note] + visit.works.flatMap { [$0.title, $0.artist, $0.note] })
                .contains { $0.localizedStandardContains(query) }
        }
    }
    static var samples: [Visit] {
        let date = Calendar(identifier: .gregorian).date(from: DateComponents(year: 2026, month: 11, day: 29))!
        return [
            Visit(id: "sample-light", title: "光的另一面", venue: "河岸美術館", date: date,
                  note: "最先記得的，是離開展間後眼睛裡留下的藍。\n\n走近那張半透明的紙，才看見顏料並沒有停在表面。背面的光把筆觸推向自己，像一段不必急著說完的話。",
                  works: [Artwork(id: "sample-paper", title: "日光練習 No. 3", artist: "許見青", note: "紙緣的藍色比正面更深。換一個角度，就會看見另一層時間。")]),
            Visit(id: "sample-city", title: "在城市邊緣，慢慢走", venue: "南室計畫", date: date.addingTimeInterval(-13 * 86400), note: "一張車票、一段拆掉的階梯，還有那些地圖上不會標註的小路。"),
            Visit(id: "sample-soft", title: "Soft Structures", venue: "未央空間", date: date.addingTimeInterval(-36 * 86400), note: "柔軟的布料承受了重量，也記下了時間。")
        ]
    }
}

enum Ink {
    static let paper = Color(red: 0.965, green: 0.953, blue: 0.918)
    static let dark = Color(red: 0.12, green: 0.20, blue: 0.18)
    static let muted = Color(red: 0.36, green: 0.40, blue: 0.36)
    static let line = Color(red: 0.77, green: 0.79, blue: 0.73)
    static let surface = Color(red: 0.995, green: 0.988, blue: 0.966)
}
@main struct AfterlightApp: App {
    @StateObject private var store = JournalStore()
    var body: some Scene {
        WindowGroup {
            JournalRoot()
                .environmentObject(store)
                .tint(Ink.dark)
                .preferredColorScheme(.light)
        }
    }
}
struct JournalRoot: View {
    @EnvironmentObject private var store: JournalStore
    @State private var editing: WritingDraft?
    var body: some View {
        NavigationStack(path: Binding(get: { store.journal.path }, set: { store.updatePath($0) })) {
            LibraryScreen { editing = $0 }
                .navigationDestination(for: JournalRoute.self) { route in
                    switch route {
                    case .visit(let id):
                        VisitScreen(visitID: id) { editing = $0 }
                    case .work(let visitID, let workID):
                        WorkScreen(visitID: visitID, workID: workID) { editing = $0 }
                    }
                }
        }
        .sheet(item: $editing) { draft in
            WritingSheet(draft: draft)
                .environmentObject(store)
        }
    }
}
struct LibraryScreen: View {
    @EnvironmentObject private var store: JournalStore
    @Environment(\.dynamicTypeSize) private var textSize
    let edit: (WritingDraft) -> Void
    var visits: [Visit] { store.filteredVisits }
    var searchQuery: String { store.journal.query.trimmingCharacters(in: .whitespacesAndNewlines) }
    var newDrafts: [WritingDraft] {
        store.journal.drafts.filter { !$0.isWork && $0.isNew }
    }
    @ViewBuilder var body: some View {
        if store.journal.visits.isEmpty {
            library
        } else {
            library.searchable(
                text: Binding(get: { store.journal.query }, set: { store.updateQuery($0) }),
                placement: .navigationBarDrawer(displayMode: .always), prompt: "搜尋手記")
        }
    }
    var library: some View {
        GeometryReader { space in
        ScrollView {
            VStack(alignment: .leading, spacing: 26) {
                ForEach(newDrafts) { draft in
                    Button { edit(draft) } label: {
                        VStack(alignment: .leading, spacing: 8) {
                            Label("繼續寫", systemImage: "pencil.line").font(.subheadline.weight(.medium))
                            Text(draft.title.isEmpty ? "未命名展覽" : draft.title)
                                .font(.system(.title3, design: .serif)).multilineTextAlignment(.leading)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading).padding(18)
                        .background(Ink.surface).overlay(Rectangle().stroke(Ink.line, lineWidth: 1))
                    }
                    .buttonStyle(.plain)
                    .accessibilityIdentifier("resume-new-visit")
                }
                if store.journal.visits.isEmpty && newDrafts.isEmpty {
                    emptyState(minimumHeight: max(0, space.size.height - 48))
                } else if visits.isEmpty && !store.journal.query.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                    ContentUnavailableView.search(text: store.journal.query)
                        .accessibilityIdentifier("empty-results")
                } else if searchQuery.isEmpty, let first = visits.first {
                    folio(first)
                    if visits.count > 1 {
                        ForEach(visits.dropFirst()) { visit in
                            visitRow(visit)
                            Divider().overlay(Ink.line)
                        }
                    }
                } else {
                    ForEach(visits) { visit in
                        if matchesQuery([visit.title, visit.venue, visit.note]) {
                            visitRow(visit)
                            Divider().overlay(Ink.line)
                        }
                        ForEach(visit.works.filter { matchesQuery([$0.title, $0.artist, $0.note]) }) { work in
                            workSearchRow(work, in: visit)
                            Divider().overlay(Ink.line)
                        }
                    }
                }
            }.padding(24)
        }
        }
        .background(Ink.paper).foregroundStyle(Ink.dark)
        .navigationTitle("餘光")
        .navigationBarTitleDisplayMode(.inline)
            .toolbarBackground(Ink.paper, for: .navigationBar)
            .toolbarBackground(.visible, for: .navigationBar)
        .toolbar {
            if !store.journal.visits.isEmpty || !newDrafts.isEmpty {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { edit(.newVisit()) } label: { Image(systemName: "plus") }
                        .accessibilityLabel("新增展覽").accessibilityIdentifier("add-visit")
                }
            }
        }
    }
    func emptyState(minimumHeight: CGFloat) -> some View {
        VStack(alignment: .leading, spacing: 30) {
            Text("把看展的餘韻，\n留在這裡。")
                .font(.system(.largeTitle, design: .serif).weight(.medium))
                .lineSpacing(6).fixedSize(horizontal: false, vertical: true)
                .padding(.top, 28)
            Rectangle().fill(Ink.dark).frame(width: 54, height: 2)
            Text("展覽、作品，還有當下的想法。")
                .font(.body).foregroundStyle(Ink.muted)
                .fixedSize(horizontal: false, vertical: true)
            Spacer(minLength: 36)
            Button { edit(.newVisit()) } label: {
                Label("記下第一場展覽", systemImage: "plus")
                    .font(.headline).padding(.vertical, 17)
                    .frame(maxWidth: .infinity)
                    .foregroundStyle(Ink.paper).background(Ink.dark)
            }.accessibilityIdentifier("add-visit")
        }.frame(maxWidth: .infinity, minHeight: minimumHeight, alignment: .topLeading)
    }
    func folio(_ visit: Visit) -> some View {
        NavigationLink(value: JournalRoute.visit(visit.id)) {
            VStack(alignment: .leading, spacing: 16) {
                HStack(alignment: .top) {
                    Text(visit.date.formatted(.dateTime.month(.twoDigits).day(.twoDigits)))
                        .font(.subheadline.monospacedDigit())
                    Spacer()
                    Image(systemName: "arrow.up.right").accessibilityHidden(true)
                }
                Text(visit.title)
                    .font(.system(.title, design: .serif).weight(.medium))
                    .fixedSize(horizontal: false, vertical: true).multilineTextAlignment(.leading)
                    .padding(.vertical, 6)
                if !visit.venue.isEmpty {
                    Text(visit.venue).font(.subheadline).multilineTextAlignment(.leading)
                }
                if !visit.note.isEmpty {
                    Divider().overlay(Ink.paper.opacity(0.5))
                    Text(preview(visit.note)).font(.body).lineSpacing(5).fixedSize(horizontal: false, vertical: true)
                        .multilineTextAlignment(.leading).lineLimit(textSize.isAccessibilitySize ? 2 : 3)
                }
                if store.journal.drafts.contains(where: { $0.id == visit.id }) {
                    Label("有未完成草稿", systemImage: "pencil.line").font(.subheadline)
                }
            }
            .padding(22).frame(maxWidth: .infinity, alignment: .leading)
            .foregroundStyle(Ink.paper).background(Ink.dark)
        }
        .buttonStyle(.plain)
        .accessibilityElement(children: .combine)
        .accessibilityLabel(visit.title + "，" + visit.venue)
        .accessibilityHint("開啟展覽手記")
        .accessibilityIdentifier("visit-row-" + visit.id)
    }
    func visitRow(_ visit: Visit) -> some View {
        NavigationLink(value: JournalRoute.visit(visit.id)) {
            VStack(alignment: .leading, spacing: 10) {
                HStack(alignment: .top, spacing: 12) {
                    Text(visit.title).font(.system(.title3, design: .serif).weight(.medium))
                        .multilineTextAlignment(.leading).fixedSize(horizontal: false, vertical: true)
                    Spacer(minLength: 2)
                    Image(systemName: "chevron.right").font(.footnote).padding(.top, 5).accessibilityHidden(true)
                }
                ViewThatFits(in: .horizontal) {
                    HStack {
                        Text(visit.venue)
                        Spacer()
                        Text(visit.date.formatted(.dateTime.month(.twoDigits).day(.twoDigits))).monospacedDigit()
                    }
                    VStack(alignment: .leading, spacing: 6) {
                        Text(visit.venue)
                        Text(visit.date.formatted(.dateTime.year().month().day()))
                    }
                }.font(.subheadline).foregroundStyle(Ink.muted)
                if !store.journal.query.isEmpty {
                    Text(searchExcerpt(visit)).font(.subheadline).foregroundStyle(Ink.muted).fixedSize(horizontal: false, vertical: true)
                        .multilineTextAlignment(.leading)
                }
            }.frame(maxWidth: .infinity, minHeight: 60, alignment: .leading).padding(.vertical, 6)
        }
        .buttonStyle(.plain).accessibilityElement(children: .combine)
        .accessibilityLabel(visit.title + "，" + visit.venue)
        .accessibilityIdentifier("visit-row-" + visit.id)
    }
    func matchesQuery(_ fields: [String]) -> Bool {
        fields.contains { $0.localizedStandardContains(searchQuery) }
    }
    func workSearchRow(_ work: Artwork, in visit: Visit) -> some View {
        Button {
            store.updatePath([.visit(visit.id), .work(visit: visit.id, work: work.id)])
        } label: {
            VStack(alignment: .leading, spacing: 10) {
                HStack(alignment: .top, spacing: 12) {
                    Text(work.title).font(.system(.title3, design: .serif).weight(.medium))
                        .multilineTextAlignment(.leading).fixedSize(horizontal: false, vertical: true)
                    Spacer(minLength: 2)
                    Image(systemName: "chevron.right").font(.footnote).padding(.top, 5).accessibilityHidden(true)
                }
                Text([work.artist, visit.title].filter { !$0.isEmpty }.joined(separator: " · "))
                    .font(.subheadline).foregroundStyle(Ink.muted)
                    .multilineTextAlignment(.leading).lineLimit(2)
                if !work.note.isEmpty {
                    Text(matchedExcerpt(work.note)).font(.subheadline).foregroundStyle(Ink.muted)
                        .multilineTextAlignment(.leading).fixedSize(horizontal: false, vertical: true)
                }
            }.frame(maxWidth: .infinity, minHeight: 60, alignment: .leading).padding(.vertical, 6)
        }
        .buttonStyle(.plain).accessibilityElement(children: .combine)
        .accessibilityLabel([work.title, work.artist, visit.title].filter { !$0.isEmpty }.joined(separator: "，"))
        .accessibilityHint("開啟作品手記")
        .accessibilityIdentifier("search-work-" + work.id)
    }
    func preview(_ text: String) -> String {
        let paragraph = text.components(separatedBy: "\n\n").first ?? text
        if paragraph.count <= 64 { return paragraph }
        return String(paragraph.prefix(64)) + "…"
    }
    func matchedExcerpt(_ text: String) -> String {
        guard let range = text.range(of: searchQuery, options: [.caseInsensitive, .diacriticInsensitive]) else { return preview(text) }
        let start = text.index(range.lowerBound, offsetBy: -22, limitedBy: text.startIndex) ?? text.startIndex
        let end = text.index(range.upperBound, offsetBy: 42, limitedBy: text.endIndex) ?? text.endIndex
        return (start == text.startIndex ? "" : "…") + String(text[start..<end]).replacingOccurrences(of: "\n", with: " ") + (end == text.endIndex ? "" : "…")
    }
    func searchExcerpt(_ visit: Visit) -> String {
        matchedExcerpt(visit.note)
    }
}
struct VisitScreen: View {
    @EnvironmentObject private var store: JournalStore
    @Environment(\.dynamicTypeSize) private var textSize
    let visitID: String
    let edit: (WritingDraft) -> Void
    var body: some View {
        if let visit = store.visit(visitID) {
            ScrollViewReader { scroll in
            ScrollView {
                VStack(alignment: .leading, spacing: 24) {
                    VStack(alignment: .leading, spacing: 10) {
                    Text(visit.date.formatted(.dateTime.year().month().day()))
                        .font(.subheadline.monospacedDigit()).foregroundStyle(Ink.muted)
                    Text(visit.title).font(.system(.title, design: .serif).weight(.medium))
                        .fixedSize(horizontal: false, vertical: true).accessibilityIdentifier("record-title")
                    if !visit.venue.isEmpty {
                        Text(visit.venue).font(.subheadline).foregroundStyle(Ink.muted)
                            .accessibilityIdentifier("record-place")
                    }
                    }
                    Divider().overlay(Ink.line)
                    if visit.note.isEmpty {
                        Button("寫下這次看展的心得") { edit(store.draft(for: visit)) }
                            .font(.body).frame(minHeight: 44)
                    } else {
                        Text(visit.note).font(.body).lineSpacing(7).textSelection(.enabled)
                            .fixedSize(horizontal: false, vertical: true)
                            .accessibilityIdentifier("record-note")
                    }
                    HStack(alignment: .firstTextBaseline) {
                        Text("作品").font(.title2.weight(.medium))
                        Text("\(visit.works.count)").font(.subheadline.monospacedDigit()).foregroundStyle(Ink.muted)
                    }.padding(.top, 14).accessibilityAddTraits(.isHeader).id("visit-works")
                    if visit.works.isEmpty {
                        Text("把想再看一次的作品留下來。")
                            .font(.body).foregroundStyle(Ink.muted)
                    }
                    ForEach(visit.works) { work in
                        NavigationLink(value: JournalRoute.work(visit: visit.id, work: work.id)) {
                            VStack(alignment: .leading, spacing: 9) {
                                Text(work.title).font(.system(.title3, design: .serif).weight(.medium))
                                if !work.artist.isEmpty { Text(work.artist).font(.subheadline).foregroundStyle(Ink.muted) }
                                if store.journal.drafts.contains(where: { $0.id == work.id }) {
                                    Label("有未完成草稿", systemImage: "pencil.line").font(.subheadline)
                                }
                            }
                            .frame(maxWidth: .infinity, minHeight: 60, alignment: .leading)
                            .padding(18).background(Ink.surface)
                        }
                        .buttonStyle(.plain).accessibilityElement(children: .combine)
                        .accessibilityIdentifier("work-row-" + work.id)
                    }
                    ForEach(store.journal.drafts.filter { $0.isWork && $0.isNew && $0.visitID == visit.id }) { draft in
                        Button { edit(draft) } label: {
                            Label(draft.title.isEmpty ? "繼續作品草稿" : draft.title, systemImage: "pencil.line")
                                .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
                        }.accessibilityIdentifier("resume-new-work")
                    }
                    Text("已存於此 iPhone").font(.footnote).foregroundStyle(Ink.muted).padding(.top, 8)
                }.frame(maxWidth: .infinity, alignment: .leading).padding(24)
            }
            .background(Ink.paper).foregroundStyle(Ink.dark)
            .navigationTitle("展覽").navigationBarTitleDisplayMode(.inline)
            .toolbarBackground(Ink.paper, for: .navigationBar)
            .toolbarBackground(.visible, for: .navigationBar)
            .toolbar {
                if !visit.works.isEmpty {
                    ToolbarItem(placement: .topBarTrailing) {
                        Button("作品") {
                            withAnimation { scroll.scrollTo("visit-works", anchor: .top) }
                        }
                        .accessibilityLabel("查看作品")
                        .accessibilityValue(String(visit.works.count))
                        .accessibilityIdentifier("show-works")
                    }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button { edit(.newWork(in: visit)) } label: { Image(systemName: "plus") }
                        .accessibilityLabel("新增作品").accessibilityIdentifier("add-work")
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button { edit(store.draft(for: visit)) } label: { Image(systemName: "pencil") }
                        .accessibilityLabel(store.journal.drafts.contains(where: { $0.id == visit.id }) ? "繼續寫" : "編輯")
                        .accessibilityIdentifier("edit-record")
                }
            }
            }
        }
    }
}
struct WorkScreen: View {
    @EnvironmentObject private var store: JournalStore
    @Environment(\.dynamicTypeSize) private var textSize
    let visitID: String
    let workID: String
    let edit: (WritingDraft) -> Void
    var body: some View {
        if let visit = store.visit(visitID), let work = store.work(workID, in: visitID) {
            ScrollView {
                VStack(alignment: .leading, spacing: 24) {
                    if !work.artist.isEmpty {
                        Text(work.artist).font(.subheadline).foregroundStyle(Ink.muted)
                            .accessibilityIdentifier("record-place")
                    }
                    Text(work.title).font(.system(.title, design: .serif).weight(.medium))
                        .fixedSize(horizontal: false, vertical: true).accessibilityIdentifier("record-title")
                    Divider().overlay(Ink.line)
                    Text(work.note.isEmpty ? "還沒有心得。" : work.note)
                        .font(.body).lineSpacing(7).textSelection(.enabled)
                        .fixedSize(horizontal: false, vertical: true).accessibilityIdentifier("record-note")
                    Text("已存於此 iPhone").font(.footnote).foregroundStyle(Ink.muted)
                }.frame(maxWidth: .infinity, alignment: .leading).padding(24)
            }
            .background(Ink.paper).foregroundStyle(Ink.dark)
            .navigationTitle("作品").navigationBarTitleDisplayMode(.inline)
            .toolbarBackground(Ink.paper, for: .navigationBar)
            .toolbarBackground(.visible, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button { edit(store.draft(for: work, in: visit)) } label: { Image(systemName: "pencil") }
                        .accessibilityLabel(store.journal.drafts.contains(where: { $0.id == work.id }) ? "繼續寫" : "編輯")
                        .accessibilityIdentifier("edit-record")
                }
            }
        }
    }
}
struct WritingSheet: View {
    @EnvironmentObject private var store: JournalStore
    @Environment(\.dismiss) private var dismiss
    @FocusState private var focused: Field?
    @State private var noteFocused = false
    @State var draft: WritingDraft
    @State private var detailsExpanded: Bool
    @State private var metadataHeight: CGFloat = 260
    @State private var showDiscard = false
    @State private var showDatePicker = false
    @State private var closing = false
    @ScaledMetric(relativeTo: .body) private var editorBottomMargin: CGFloat = 24
    enum Field: String, Hashable { case title, place, note }

    init(draft: WritingDraft) {
        _draft = State(initialValue: draft)
        _detailsExpanded = State(initialValue: draft.detailsExpanded ?? (draft.isNew && draft.note.isEmpty))
    }

    var body: some View {
        NavigationStack {
            GeometryReader { space in
                VStack(alignment: .leading, spacing: 12) {
                    if !noteFocused && detailsExpanded {
                        ScrollView {
                            metadata
                                .background(GeometryReader { geometry in
                                    Color.clear.preference(key: MetadataHeight.self, value: geometry.size.height)
                                })
                        }
                        .frame(height: min(metadataHeight, max(100, space.size.height * 0.52)))
                        .scrollDismissesKeyboard(.interactively)
                        .padding(16)
                        .background(Ink.surface, in: RoundedRectangle(cornerRadius: 20))
                    }
                    NativeNoteEditor(
                        text: $draft.note,
                        selection: $draft.selection,
                        isFocused: $noteFocused,
                        bottomInset: editorBottomMargin,
                        onHide: { noteFocused = false },
                        onDiscard: { showDiscard = true })
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                    .overlay(alignment: .topLeading) {
                        if draft.note.isEmpty {
                            Text("寫下此刻的想法…").font(.body).foregroundStyle(Ink.muted)
                                .padding(16).allowsHitTesting(false).accessibilityHidden(true)
                        }
                    }
                    .background {
                        #if DEBUG
                        if ProcessInfo.processInfo.arguments.contains("--native-editor-probe") {
                            NativeEditorGeometryProbe().frame(width: 1, height: 1)
                        }
                        #endif
                    }
                    .background(Ink.surface, in: RoundedRectangle(cornerRadius: 20))
                    .clipShape(RoundedRectangle(cornerRadius: 20))

                    if let error = store.writeError {
                        VStack(alignment: .leading, spacing: 8) {
                            Text(error).foregroundStyle(Color(red: 0.65, green: 0.19, blue: 0.14))
                                .accessibilityIdentifier("save-error")
                            Button("重試儲存") { save() }.frame(minHeight: 44)
                                .accessibilityIdentifier("retry-save")
                        }.font(.footnote)
                    }
                }
                .padding(16)
                .onPreferenceChange(MetadataHeight.self) { value in
                    if value > 0 { metadataHeight = value }
                }
            }
            .background(Ink.paper).foregroundStyle(Ink.dark)
            .navigationTitle(draft.isWork ? "作品手記" : "展覽手記")
            .navigationBarTitleDisplayMode(.inline)
            .toolbarBackground(Ink.paper, for: .navigationBar)
            .toolbarBackground(.visible, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button {
                        closing = true
                        store.remember(draft)
                        if store.writeError == nil { dismiss() }
                        else { closing = false }
                    } label: { Image(systemName: "xmark") }
                        .accessibilityLabel("稍後").accessibilityHint("保留草稿並關閉")
                        .accessibilityIdentifier("close-editor")
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        focused = nil
                        if noteFocused {
                            noteFocused = false
                            detailsExpanded = true
                        } else {
                            detailsExpanded.toggle()
                        }
                    } label: {
                        Image(systemName: "list.bullet.rectangle")
                    }
                    .accessibilityLabel(draft.isWork ? "作品資料" : "展覽資料")
                    .accessibilityValue(detailsExpanded && !noteFocused ? "已展開" : "已收起")
                    .accessibilityIdentifier("details-toggle")
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button { save() } label: { Image(systemName: "checkmark") }
                        .accessibilityLabel("儲存").accessibilityIdentifier("save-record")
                }
                ToolbarItemGroup(placement: .keyboard) {
                    if !noteFocused {
                        Menu {
                            Button("捨棄草稿", role: .destructive) { showDiscard = true }
                        } label: { Image(systemName: "ellipsis") }
                            .accessibilityLabel("草稿選項")
                        Button {
                            detailsExpanded = false
                            focused = nil
                            noteFocused = true
                        } label: {
                            Label("寫心得", systemImage: "pencil.line").labelStyle(.iconOnly)
                        }.accessibilityIdentifier("write-note")
                        Spacer()
                        Button { focused = nil } label: { Image(systemName: "keyboard.chevron.compact.down") }
                            .accessibilityLabel("收起鍵盤").accessibilityIdentifier("hide-keyboard")
                    }
                }
            }
            .sheet(isPresented: $showDatePicker) {
                NavigationStack {
                    DatePicker("看展日期", selection: $draft.date, displayedComponents: .date)
                        .datePickerStyle(.wheel).labelsHidden()
                        .accessibilityIdentifier("date-picker")
                        .padding(16)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                        .background(Ink.paper)
                        .navigationTitle("看展日期")
                        .navigationBarTitleDisplayMode(.inline)
                        .toolbar {
                            ToolbarItem(placement: .confirmationAction) {
                                Button("完成") { showDatePicker = false }
                                    .accessibilityIdentifier("finish-date")
                            }
                        }
                }
                .presentationDetents([.medium])
            }
            .confirmationDialog("捨棄這份草稿？", isPresented: $showDiscard, titleVisibility: .visible) {
                Button("捨棄草稿", role: .destructive) {
                    closing = true
                    if store.discard(draft) { dismiss() }
                    else { closing = false }
                }
                Button("繼續編輯", role: .cancel) { }
            }
            .interactiveDismissDisabled(store.writeError != nil)
            .onChange(of: draft) { _, value in
                if !closing { store.remember(value) }
            }
            .onChange(of: detailsExpanded) { _, value in draft.detailsExpanded = value }
            .onChange(of: focused) { _, value in
                if let value {
                    draft.focusedField = value.rawValue
                    noteFocused = false
                }
            }
            .onChange(of: noteFocused) { _, value in
                if value {
                    focused = nil
                    draft.focusedField = Field.note.rawValue
                    detailsExpanded = false
                }
            }
            .onAppear {
                if draft.focusedField == Field.note.rawValue,
                   store.journal.drafts.contains(where: { $0.id == draft.id }) {
                    noteFocused = true
                }
            }
        }
    }

    var metadata: some View {
        VStack(alignment: .leading, spacing: 18) {
            TextField(draft.isWork ? "作品名稱" : "展覽名稱", text: $draft.title,
                      prompt: Text(draft.isWork ? "作品名稱" : "展覽名稱").foregroundColor(Ink.muted), axis: .vertical)
                .font(.body.weight(.medium))
                .frame(minHeight: 44, alignment: .leading)
                .focused($focused, equals: .title)
                .accessibilityLabel(draft.isWork ? "作品名稱" : "展覽名稱")
                .accessibilityIdentifier("title-field")
            Divider().overlay(Ink.line)
            TextField(draft.isWork ? "藝術家" : "地點", text: $draft.place,
                      prompt: Text(draft.isWork ? "藝術家" : "地點").foregroundColor(Ink.muted), axis: .vertical)
                .frame(minHeight: 44, alignment: .leading)
                .focused($focused, equals: .place)
                .accessibilityLabel(draft.isWork ? "藝術家" : "地點")
                .accessibilityIdentifier("place-field")
            if !draft.isWork {
                VStack(alignment: .leading, spacing: 8) {
                    Text("看展日期").font(.subheadline).foregroundStyle(Ink.muted)
                    Button { showDatePicker = true } label: {
                        Text(draft.date, format: .dateTime.year().month(.wide).day())
                            .font(.body).multilineTextAlignment(.leading)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .padding(.vertical, 8).contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .accessibilityHint("更改看展日期")
                    .accessibilityIdentifier("visit-date")
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.top, 12).padding(.bottom, 6)
    }

    func save() {
        closing = true
        if store.save(draft) { focused = nil; noteFocused = false; dismiss() }
        else {
            closing = false
            if draft.title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                detailsExpanded = true
                focused = .title
            }
        }
    }
}

private struct MetadataHeight: PreferenceKey {
    static var defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = max(value, nextValue()) }
}

struct NativeNoteEditor: UIViewRepresentable {
    @Binding var text: String
    @Binding var selection: WritingSelection?
    @Binding var isFocused: Bool
    let bottomInset: CGFloat
    let onHide: () -> Void
    let onDiscard: () -> Void

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    func makeUIView(context: Context) -> ContinuationTextView {
        let view = ContinuationTextView(frame: .zero, textContainer: nil)
        view.delegate = context.coordinator
        view.backgroundColor = .clear
        view.textColor = UIColor(Ink.dark)
        view.tintColor = UIColor(Ink.dark)
        view.adjustsFontForContentSizeCategory = true
        view.isScrollEnabled = true
        view.alwaysBounceVertical = true
        view.keyboardDismissMode = .interactive
        view.contentInsetAdjustmentBehavior = .never
        view.accessibilityLabel = "心得"
        view.accessibilityIdentifier = "note-field"
        view.textContainer.lineFragmentPadding = 0
        let toolbar = UIToolbar(frame: CGRect(x: 0, y: 0, width: 0, height: 44))
        let appearance = UIToolbarAppearance()
        appearance.configureWithOpaqueBackground()
        appearance.backgroundColor = UIColor(Ink.paper)
        toolbar.standardAppearance = appearance
        toolbar.scrollEdgeAppearance = appearance
        toolbar.tintColor = UIColor(Ink.dark)
        let coordinator = context.coordinator
        let more = UIBarButtonItem(image: UIImage(systemName: "ellipsis"),
            menu: UIMenu(children: [UIAction(title: "捨棄草稿", attributes: .destructive) { [weak coordinator] _ in
                coordinator?.parent.onDiscard()
            }]))
        more.accessibilityLabel = "草稿選項"
        let hide = UIBarButtonItem(image: UIImage(systemName: "keyboard.chevron.compact.down"),
            style: .plain, target: coordinator, action: #selector(Coordinator.hideKeyboard))
        hide.accessibilityLabel = "收起鍵盤"
        hide.accessibilityIdentifier = "hide-keyboard"
        toolbar.items = [more, UIBarButtonItem(barButtonSystemItem: .flexibleSpace, target: nil, action: nil), hide]
        view.inputAccessoryView = toolbar
        return view
    }

    func updateUIView(_ view: ContinuationTextView, context: Context) {
        let coordinator = context.coordinator
        coordinator.parent = self
        coordinator.applying = true
        let font = UIFont.preferredFont(forTextStyle: .body, compatibleWith: view.traitCollection)
        if view.font != font { view.font = font; view.revealSelection = true }
        view.textContainerInset = UIEdgeInsets(top: 16, left: 16, bottom: bottomInset, right: 16)
        if view.text != text { view.text = text; view.revealSelection = true }
        let desired = selection ?? WritingSelection(location: text.utf16.count, length: 0)
        let count = view.text.utf16.count
        let start = min(max(0, desired.location), count)
        let end = min(start + max(0, desired.length), count)
        if coordinator.currentSelection(view) != WritingSelection(location: start, length: end - start),
           let first = view.position(from: view.beginningOfDocument, offset: start),
           let last = view.position(from: view.beginningOfDocument, offset: end) {
            view.selectedTextRange = view.textRange(from: first, to: last)
            view.revealSelection = true
        }
        coordinator.applying = false
        view.setNeedsLayout()
        if isFocused && !view.isFirstResponder {
            DispatchQueue.main.async { [weak view, weak coordinator] in
                guard let view, view.window != nil, coordinator?.parent.isFocused == true else { return }
                view.layoutIfNeeded()
                view.revealCaret()
                view.becomeFirstResponder()
                view.revealSelection = true
                view.setNeedsLayout()
            }
        } else if !isFocused && view.isFirstResponder {
            view.resignFirstResponder()
        }
    }

    final class Coordinator: NSObject, UITextViewDelegate {
        var parent: NativeNoteEditor
        var applying = false
        init(_ parent: NativeNoteEditor) { self.parent = parent }

        func currentSelection(_ view: UITextView) -> WritingSelection? {
            guard let range = view.selectedTextRange else { return nil }
            let start = view.offset(from: view.beginningOfDocument, to: range.start)
            let end = view.offset(from: view.beginningOfDocument, to: range.end)
            return WritingSelection(location: start, length: end - start)
        }
        func textViewDidBeginEditing(_ textView: UITextView) {
            parent.isFocused = true
        }
        func textViewDidEndEditing(_ textView: UITextView) {
            if parent.isFocused { parent.isFocused = false }
        }
        func textViewDidChange(_ textView: UITextView) {
            guard !applying else { return }
            parent.text = textView.text
            parent.selection = currentSelection(textView)
            (textView as? ContinuationTextView)?.revealSelection = true
            textView.setNeedsLayout()
        }
        func textViewDidChangeSelection(_ textView: UITextView) {
            guard !applying else { return }
            let value = currentSelection(textView)
            if parent.selection != value { parent.selection = value }
        }
        @objc func hideKeyboard() { parent.onHide() }
    }
}

final class ContinuationTextView: UITextView {
    var revealSelection = false
    private var previousSize = CGSize.zero

    override init(frame: CGRect, textContainer: NSTextContainer?) {
        super.init(frame: frame, textContainer: textContainer)
        for event in [UIResponder.keyboardDidShowNotification, UIResponder.keyboardDidChangeFrameNotification] {
            NotificationCenter.default.addObserver(self, selector: #selector(keyboardFinished(_:)),
                                                   name: event, object: nil)
        }
    }
    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }
    deinit { NotificationCenter.default.removeObserver(self) }

    func revealCaret() {
        guard let range = selectedTextRange else { return }
        scrollRectToVisible(caretRect(for: range.end).insetBy(dx: 0, dy: -8), animated: false)
    }

    @objc private func keyboardFinished(_ notification: Notification) {
        guard isFirstResponder else { return }
        revealSelection = true
        setNeedsLayout()
        layoutIfNeeded()
    }

    override func layoutSubviews() {
        super.layoutSubviews()
        if bounds.size != previousSize {
            previousSize = bounds.size
            revealSelection = true
        }
        if revealSelection, isFirstResponder {
            revealSelection = false
            revealCaret()
        }
    }
}


#if DEBUG
// Diagnostic only. Observes the native editor's UITextView; never changes
// its text, selection, content offset, insets or focus.
struct NativeEditorGeometryProbe: UIViewRepresentable {
    func makeUIView(context: Context) -> NativeEditorGeometryView {
        NativeEditorGeometryView(expectedUTF16Count:
            Int(ProcessInfo.processInfo.environment["AFTERLIGHT_PROBE_UTF16_LENGTH"] ?? "") ?? 0)
    }
    func updateUIView(_ uiView: NativeEditorGeometryView, context: Context) { }
    static func dismantleUIView(_ uiView: NativeEditorGeometryView, coordinator: ()) {
        uiView.stopObserving()
    }
}

final class NativeEditorGeometryView: UIView {
    private let expectedUTF16Count: Int
    private weak var observedText: UITextView?
    private var observing = false
    private var sequence = 0
    private static var records: [[String: Any]] = []
    private static var recordsLoaded = false
    init(expectedUTF16Count: Int) {
        self.expectedUTF16Count = expectedUTF16Count
        super.init(frame: .zero)
        if !Self.recordsLoaded {
            Self.recordsLoaded = true
            let file = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
                .appendingPathComponent("native-editor-geometry.json")
            if let data = try? Data(contentsOf: file),
               let records = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]] {
                Self.records = records
            }
        }
        isUserInteractionEnabled = false
        isAccessibilityElement = true
        accessibilityIdentifier = "native-editor-geometry-probe"
        accessibilityLabel = "Native editor geometry diagnostic"
        accessibilityValue = "waiting for native text event"
    }
    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }
    override func didMoveToWindow() {
        super.didMoveToWindow()
        if window != nil && !observing {
            observing = true
            for name in [UITextView.textDidBeginEditingNotification,
                         UITextView.textDidChangeNotification,
                         UITextView.textDidEndEditingNotification] {
                NotificationCenter.default.addObserver(self, selector: #selector(observe(_:)),
                                                       name: name, object: nil)
            }
            for name in [UIResponder.keyboardDidShowNotification, UIResponder.keyboardDidChangeFrameNotification] {
                NotificationCenter.default.addObserver(self, selector: #selector(observeKeyboard(_:)),
                                                       name: name, object: nil)
            }
        } else if window == nil { stopObserving() }
    }
    func stopObserving() {
        NotificationCenter.default.removeObserver(self)
        observing = false
    }
    @objc private func observe(_ notification: Notification) {
        guard let text = notification.object as? UITextView,
              text.window === window,
              text.text.utf16.count == expectedUTF16Count else { return }
        observedText = text
        let event = notification.name == UITextView.textDidChangeNotification ? "text-change"
            : notification.name == UITextView.textDidBeginEditingNotification ? "begin-editing" : "end-editing"
        observe(text, event: event)
    }
    @objc private func observeKeyboard(_ notification: Notification) {
        guard let text = observedText, text.window === window, text.isFirstResponder,
              text.text.utf16.count == expectedUTF16Count else { return }
        observe(text, event: notification.name == UIResponder.keyboardDidShowNotification
                ? "keyboard-did-show" : "keyboard-did-change-frame")
    }
    private func observe(_ text: UITextView, event: String) {
        sequence += 1
        let current = sequence
        record(text, event: event, phase: "notification", sequence: current)
        DispatchQueue.main.async { [weak self, weak text] in
            guard let self, let text, self.sequence == current else { return }
            text.window?.layoutIfNeeded()
            DispatchQueue.main.async { [weak self, weak text] in
                guard let self, let text, self.sequence == current else { return }
                self.record(text, event: event, phase: "layout-settled", sequence: current)
            }
        }
    }
    private func rect(_ value: CGRect) -> [String: Any] {
        if value.isNull || value.isInfinite { return ["empty": true] }
        return ["x": Double(value.minX), "y": Double(value.minY),
                "width": Double(value.width), "height": Double(value.height)]
    }
    private func inset(_ value: UIEdgeInsets) -> [String: Double] {
        ["top": Double(value.top), "left": Double(value.left),
         "bottom": Double(value.bottom), "right": Double(value.right)]
    }
    private func record(_ text: UITextView, event: String, phase: String, sequence: Int) {
        guard let window = text.window else { return }
        let viewport = text.convert(text.bounds, to: window)
        var clippedViewport = viewport
        var ancestors: [[String: Any]] = []
        var ancestor = text.superview
        while let view = ancestor {
            let area = view.convert(view.bounds, to: window)
            if view.clipsToBounds { clippedViewport = clippedViewport.intersection(area) }
            var item: [String: Any] = ["class": String(describing: type(of: view)),
                                     "windowFrame": rect(area), "clipsToBounds": view.clipsToBounds]
            if let scroll = view as? UIScrollView {
                item["contentOffset"] = ["x": Double(scroll.contentOffset.x), "y": Double(scroll.contentOffset.y)]
            }
            ancestors.append(item)
            ancestor = view.superview
        }
        var item: [String: Any] = [
            "sequence": sequence, "event": event, "phase": phase,
            "uptimeSeconds": ProcessInfo.processInfo.systemUptime,
            "ownerClass": String(describing: type(of: text)),
            "firstResponder": text.isFirstResponder,
            "utf16Count": text.text.utf16.count,
            "documentEndOffset": text.offset(from: text.beginningOfDocument, to: text.endOfDocument),
            "selectedRange": ["location": text.selectedRange.location, "length": text.selectedRange.length],
            "bounds": rect(text.bounds), "viewportWindow": rect(viewport),
            "clippedViewportWindow": rect(clippedViewport),
            "contentOffset": ["x": Double(text.contentOffset.x), "y": Double(text.contentOffset.y)],
            "contentSize": ["width": Double(text.contentSize.width), "height": Double(text.contentSize.height)],
            "contentInset": inset(text.contentInset), "adjustedContentInset": inset(text.adjustedContentInset),
            "textContainerInset": inset(text.textContainerInset),
            "fontPointSize": Double(text.font?.pointSize ?? 0),
            "systemTextSize": text.traitCollection.preferredContentSizeCategory.rawValue,
            "ancestors": ancestors
        ]
        if let selection = text.selectedTextRange {
            let caret = text.caretRect(for: selection.end)
            let caretWindow = text.convert(caret, to: window)
            item["selectionStartOffset"] = text.offset(from: text.beginningOfDocument, to: selection.start)
            item["selectionEndOffset"] = text.offset(from: text.beginningOfDocument, to: selection.end)
            item["caretLocal"] = rect(caret)
            item["caretWindow"] = rect(caretWindow)
            item["caretWithinClippedViewport"] = clippedViewport.contains(caretWindow)
        }
        Self.records.append(item)
        let url = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("native-editor-geometry.json")
        do {
            let data = try JSONSerialization.data(withJSONObject: Self.records, options: [.prettyPrinted, .sortedKeys])
            try data.write(to: url, options: .atomic)
            let current = try JSONSerialization.data(withJSONObject: item, options: [.sortedKeys])
            accessibilityValue = String(data: current, encoding: .utf8)
        } catch {
            accessibilityValue = "native geometry write failed: \(error)"
        }
    }
}
#endif
