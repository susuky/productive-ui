from sheets import sheet
import os
sizes=['1440x900','390x844','320x568','390x640','320x480']
for a in ['V29','V35','V26','V33']:
    for kind in ('initial','active','active-before','received-first'):
        imgs=[f'visual/{a}/{sz}/{kind}.png' for sz in sizes]
        if all(os.path.exists(x) for x in imgs):
            sheet([imgs[:1],imgs[1:]],f'visual/{a}/{kind}.png')
