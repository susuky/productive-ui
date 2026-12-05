import SwiftUI

enum Ink {
    static let paper = Color(red: 0.965, green: 0.953, blue: 0.918)
    static let dark = Color(red: 0.12, green: 0.20, blue: 0.18)
    static let muted = Color(red: 0.38, green: 0.42, blue: 0.38)
    static let line = Color(red: 0.77, green: 0.79, blue: 0.73)
}
struct Specimen: Identifiable {
    let id: Int
    let title: String
    let venue: String
    let date: String
    let note: String
}
let specimens = [
    Specimen(id: 1, title: "光的另一面", venue: "河岸美術館", date: "11.29", note: "最先記得的，是離開展間後眼睛裡留下的藍。\n\n走近那張半透明的紙，才看見顏料並沒有停在表面。背面的光把筆觸推向自己，像一段不必急著說完的話。"),
    Specimen(id: 2, title: "在城市邊緣，慢慢走", venue: "南室計畫", date: "11.16", note: "一張車票、一段拆掉的階梯，還有那些地圖上不會標註的小路。"),
    Specimen(id: 3, title: "Soft Structures", venue: "未央空間", date: "10.24", note: "柔軟的布料承受了重量，也記下了時間。")
]
@main struct AfterlightApp: App {
    var body: some Scene {
        WindowGroup {
            NavigationStack { CompositionView() }
                .tint(Ink.dark)
                .preferredColorScheme(.light)
        }
    }
}
struct CompositionView: View {
    var folio: Bool { !ProcessInfo.processInfo.arguments.contains("--ledger") }
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 28) {
                HStack(alignment: .firstTextBaseline) {
                    Text("餘光").font(.system(.largeTitle, design: .serif).weight(.medium))
                    Spacer()
                    Text("2026").font(.subheadline.monospacedDigit()).foregroundStyle(Ink.muted)
                }
                if folio {
                    NavigationLink { SpecimenDetail(item: specimens[0]) } label: {
                        VStack(alignment: .leading, spacing: 24) {
                            HStack {
                                Text("11 / 29").font(.subheadline.monospacedDigit())
                                Spacer()
                                Image(systemName: "arrow.up.right")
                            }
                            Text("光的\n另一面").font(.system(.largeTitle, design: .serif).weight(.medium)).lineSpacing(6)
                                .padding(.vertical, 12)
                            Text("河岸美術館").font(.subheadline)
                            Divider().overlay(Color.white.opacity(0.5))
                            Text(specimens[0].note.components(separatedBy: "\n")[0])
                                .font(.body).lineSpacing(4)
                        }
                        .padding(26).frame(maxWidth: .infinity, alignment: .leading)
                        .foregroundStyle(Ink.paper).background(Ink.dark)
                    }.accessibilityIdentifier("visit-1")
                    Text("展覽手記").font(.headline)
                    ForEach(specimens.dropFirst()) { item in row(item) }
                } else {
                    Text("看過的展，\n留下的想法。").font(.system(.largeTitle, design: .serif)).lineSpacing(4)
                    Divider()
                    ForEach(specimens) { item in
                        HStack(alignment: .top, spacing: 20) {
                            Text(item.date).font(.subheadline.monospacedDigit()).foregroundStyle(Ink.muted).frame(width: 52, alignment: .leading)
                            VStack(alignment: .leading, spacing: 12) {
                                row(item)
                                Text(item.note.components(separatedBy: "\n")[0]).font(.body).foregroundStyle(Ink.muted).lineSpacing(4)
                            }
                        }
                        Divider()
                    }
                }
            }.padding(24)
        }
        .background(Ink.paper).foregroundStyle(Ink.dark)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button {} label: { Image(systemName: "plus") }.accessibilityLabel("新增展覽")
            }
        }
        .toolbarBackground(Ink.paper, for: .navigationBar)
    }
    func row(_ item: Specimen) -> some View {
        NavigationLink { SpecimenDetail(item: item) } label: {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 8) {
                    Text(item.title).font(.system(.title3, design: .serif).weight(.medium)).multilineTextAlignment(.leading)
                    Text(item.venue).font(.subheadline).foregroundStyle(Ink.muted)
                }
                Spacer()
                Image(systemName: "chevron.right").font(.footnote)
            }.frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
        }.accessibilityIdentifier("visit-\(item.id)")
    }
}
struct SpecimenDetail: View {
    let item: Specimen
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                Text(item.date + " · " + item.venue).font(.subheadline).foregroundStyle(Ink.muted)
                Text(item.title).font(.system(.largeTitle, design: .serif).weight(.medium))
                Divider()
                Text(item.note).font(.body).lineSpacing(7)
            }.frame(maxWidth: .infinity, alignment: .leading).padding(24)
        }.background(Ink.paper).foregroundStyle(Ink.dark).navigationTitle("展覽").navigationBarTitleDisplayMode(.inline)
    }
}
