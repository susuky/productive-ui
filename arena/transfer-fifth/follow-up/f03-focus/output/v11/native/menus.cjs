const {suite,put}=require('./h.cjs')
suite('menus',{
async files(d){await d.choose('Cove.svg');await d.tap('#main_button');await d.inspect('menu');put(d.dir+'menu-items.txt',await d.p.locator('#main_button').first().innerHTML())},
async layers(d){await d.choose('Cove.svg');await d.tap('se-text#sidepanel_handle');await d.tap('#layer_new');await d.inspect('prompt')}
})
