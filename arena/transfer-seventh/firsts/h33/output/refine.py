from pathlib import Path
index=Path('site/index.html')
html=index.read_text()
html=html.replace('<div class="mobile_menu">','''<div class="mobile_menu">
        <button id="menu-scroll" type="button" aria-label="More menus" aria-controls="main_menu">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 5 7 7-7 7"/></svg>
        </button>''')
html=html.replace('id="proof-download" title=','id="proof-download" aria-label="Export split PNG" title=')
index.write_text(html)
css=Path('site/compare.css')
style=css.read_text()
style=style.replace('body:has(#popups .popup, #proof-notice:not([hidden])) .alertify-notifier .ajs-success {visibility:hidden;}','body:has(#popups .popup, #proof-notice:not([hidden])) .alertify-notifier .ajs-success {display:none;}')
style=style.replace('#proof-image {image-rendering:pixelated}', '#proof-image.enlarged {image-rendering:pixelated}')
style=style.replace('#proof-meta {padding-right:0}', '''#tools_container {width:99px;}
    #tools_container .item {width:42px;height:42px;border-radius:4px}
    #tools_container .item:after {background-size:22px auto}
    #mobile_menu_button,#left_mobile_menu_button {width:44px}
    #main_menu > ul.menu_bar {margin-inline:44px}
    #main_menu > ul.menu_bar > li > a {font-size:13px}
    #menu-scroll {display:none}
    #menu-scroll svg {width:16px;height:16px;}
    #menu-scroll.previous svg {transform:rotate(180deg)}''')
style=style.replace('@media(max-width:415px) {','''@media(max-width:500px) {
    #menu-scroll {display:grid;position:absolute;top:0;right:44px;width:34px;height:50px;z-index:101;
        background:var(--menu-background-color);border:none;color:var(--text-color-muted)}
    #main_menu > ul.menu_bar {margin-right:78px}
}
@media(max-width:415px) {''')
style=style.replace('#action_attributes:has(.pressure) .size {min-width:100%}', '''#action_attributes:has(.pressure) .size {min-width:100%;justify-content:space-between}
    #action_attributes:has(.pressure) .size #size {flex:auto;max-width:115px}
    #action_attributes:has(.pressure) .size input {width:100%}''')
style=style.replace('#proof-notice {z-index:20000}', '#proof-notice {z-index:20000}')
style=style.replace('#proof-stage {margin:40px 16px 12px}', '#proof-stage {margin:40px 18px 12px}')
css.write_text(style)
js=Path('site/compare.js')
src=js.read_text().replace('        art.style.width =', '''        canvas.classList.toggle('enlarged', scale > 1);
        art.style.width =''')
src=src.replace('    function notify(message) {','''    // Keep the complete miniPaint menu accessible without squeezing its labels on phones.
    const menu = document.querySelector('#main_menu .menu_bar');
    const scroll = document.getElementById('menu-scroll');
    menu.addEventListener('scroll', () => {
        const atEnd = menu.scrollLeft + menu.clientWidth >= menu.scrollWidth - 1;
        scroll.classList.toggle('previous', atEnd);
        scroll.setAttribute('aria-label', atEnd ? 'Previous menus' : 'More menus');
    });
    scroll.onclick = () => {
        menu.scrollLeft = scroll.classList.contains('previous') ? 0 : menu.scrollWidth;
    };
    const tools = document.getElementById('tools_container');
    const panels = document.querySelector('.sidebar_right');
    document.getElementById('left_mobile_menu_button').addEventListener('click', () => panels.classList.remove('active'));
    document.getElementById('mobile_menu_button').addEventListener('click', () => tools.classList.remove('active'));
    new ResizeObserver(() => FileOpen.Base_gui.GUI_information.show_size())
        .observe(document.getElementById('canvas_minipaint'));

    function notify(message) {''')
js.write_text(src)
