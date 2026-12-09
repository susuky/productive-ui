from pathlib import Path
R=Path('/home/nvidia/ping/productive-ui')
W=R/'.artifacts/actual-refinement-349/working'
S=W/'atlas-source/apps/web/src'
D=R/'docs/reviews/v08/actual-refinement-349'
p=S/'components/FirstDaySetup.tsx'
(D/'directions/empty-first.tsx').write_text(p.read_text())
s=p.read_text()
old='''            </div>
        </div></div>'''
new='''            </div>
            <figure className="first-day-visual"><img src="/exercise-media/generated/20261114-imagegen/squat.jpg" width="384" height="384" alt=""/></figure>
        </div></div>'''
assert old in s
p.write_text(s.replace(old,new))
css="""
html body .app-shell .main-content .today-overview.is-first-day{display:block;max-inline-size:none}
html body .app-shell .main-content .today-overview.is-first-day .today-heading{display:flex;flex-direction:row;align-items:center;justify-content:space-between;min-inline-size:0;gap:1rem;margin-block:0 1.5rem}
html body .app-shell .main-content .today-overview.is-first-day .today-heading-identity{display:flex;flex-direction:row;align-items:baseline;gap:1rem}
html body .app-shell .main-content .today-overview.is-first-day .today-heading h1{font-family:var(--atlas-display);font-size:2.25rem;line-height:1.1;letter-spacing:-.025em}
html body .app-shell .main-content .today-overview.is-first-day .training-date{display:block}
html body .app-shell .main-content .today-overview.is-first-day .training-date>strong,
html body .app-shell .main-content .today-overview.is-first-day .training-date>.training-date-long{display:none}
html body .app-shell .main-content .today-overview.is-first-day .training-date>.training-date-compact{display:block;font-size:.8125rem;line-height:1.5;white-space:normal}
html body .app-shell .main-content .today-overview.is-first-day .first-day-workout{display:grid;grid-template-columns:minmax(0,1fr) minmax(220px,300px);grid-template-areas:"heading visual" "actions visual";grid-template-rows:1fr 1fr;gap:1.5rem 2.5rem;align-items:center;min-block-size:0;padding:2rem 2.5rem}
html body .app-shell .main-content .today-overview.is-first-day .first-day-workout>h2{grid-area:heading;align-self:end;max-inline-size:none;margin:0;font-size:clamp(3rem,6vw,5.5rem)}
html body .app-shell .main-content .today-overview.is-first-day .first-day-actions{grid-area:actions;align-self:start}
html body .app-shell .first-day-visual{grid-area:visual;align-self:center;margin:0;min-inline-size:0;overflow:hidden;border-radius:3px;aspect-ratio:1}
html body .app-shell .first-day-visual img{display:block;inline-size:100%;block-size:100%;object-fit:cover}
@media(max-width:760px){
 html body .app-shell .main-content .today-overview.is-first-day .today-heading{align-items:center;gap:8px}
 html body .app-shell .main-content .today-overview.is-first-day .today-heading-identity{flex-direction:column;align-items:flex-start;gap:4px}
 html body .app-shell .main-content .today-overview.is-first-day .today-heading h1{font-size:2rem}
 html body .app-shell .main-content .today-overview.is-first-day .first-day-workout{grid-template-columns:minmax(0,1fr) 40%;grid-template-areas:"heading heading" "actions visual";grid-template-rows:auto auto;gap:1.5rem 1rem;padding:1.5rem}
 html body .app-shell .main-content .today-overview.is-first-day .first-day-workout>h2{font-size:clamp(2.5rem,10vw,3.5rem);align-self:start}
 html body .app-shell .main-content .today-overview.is-first-day .first-day-actions{flex-direction:column;align-items:flex-start;gap:.5rem;align-self:center}
 html body .app-shell .main-content .today-overview.is-first-day .first-day .btn.primary{gap:.5rem;padding:.75rem .8rem}
}
@media(max-width:350px){
 html body .app-shell .main-content .today-overview.is-first-day .first-day-workout{padding:1rem;gap:1rem .75rem;grid-template-columns:minmax(0,1fr) 36%}
 html body .app-shell .main-content .today-overview.is-first-day .first-day-workout>h2{font-size:2.5rem}
 html body .app-shell .first-day-actions>a{font-size:.8125rem;gap:3px}
}
"""
p=S/'components/TrainingIdentity.css';p.write_text(p.read_text()+css)
p=D/'directions/training-sheet.css';p.write_text(p.read_text()+'\nhtml body .app-shell .first-day-visual{display:none}\nhtml body .app-shell .main-content .today-overview.is-first-day .first-day-workout{grid-template-columns:1fr;grid-template-areas:"heading" "actions"}\n')
print('Applied observed empty-header fix and actual existing exercise imagery.')
