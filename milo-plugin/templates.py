"""Turns the studio copy inside the plugin into named templates instead of numbered episodes. usage: templates.py <studio copy>"""
import os, re, sys
os.chdir(sys.argv[1]); T = {'01': 'shop', '02': 'street', '03': 'courtroom', '04': 'bedcar', '05': 'bistro', '06': 'office', '08': 'detective'}
os.rename('tools/fit_voices.py', 'tools/ep01_fit_voices.py')
for n, w in T.items():
    for a in (f'src/ep{n}', f'audio/ep{n}', f'public/ep{n}', f'tools/ep{n}_audio.py', f'tools/ep{n}_fit_voices.py'): os.rename(a, a.replace(f'ep{n}', w))
for d, _, files in os.walk('.'):
    for f in files:
        if not f.endswith(('.ts', '.tsx', '.js', '.mjs', '.py', '.sh', '.json', '.md')) or f == 'package-lock.json' or f == 'new_episode.sh': continue
        p = os.path.join(d, f); s = old = open(p).read()
        s = re.sub(r'^// Episode \d+: ".*?"\. ', '// A template: replace the story, keep the machinery. ', s); s = re.sub(r'^// Episode \d+: ', '// ', s)
        for n, w in T.items(): s = s.replace(f'ep{n}', w).replace(f'Ep{n}', w.capitalize()).replace(f'Episode{n}', w.capitalize()).replace(f'FRAMES{n}', f'{w.upper()}_FRAMES')
        if s != old: open(p, 'w').write(s)
p = 'src/index.tsx'; s = open(p).read(); s = s.replace("{Episode, FRAMES} from './shop", "{Episode as Shop, FRAMES as SHOP_FRAMES} from './shop").replace('component={Episode} durationInFrames={FRAMES}', 'component={Shop} durationInFrames={SHOP_FRAMES}'); open(p, 'w').write(s)
# the channel text and the layout stay, the finished uploads go
p = 'brand/youtube-text.md'; s = open(p).read(); open(p, 'w').write(s[:s.index('# Episode 1')].rstrip() + '''

# Every upload

Fill this in for each new Short. The rules are in `references/00_CHANNEL_LOCK.md`.

**Title:** When [the moment, as a viewer would say it]

**Backup titles:**
- POV: [the moment]
- My brain when [the moment]

**Description:**
"[A line from Brain.]" [The situation in one or two short sentences, ending on the problem.]

[One question people can answer in a comment.]

Milo and His Brain: small everyday problems, handled as badly as possible.

#shorts #relatable #animation

**Tags:** [about 5 for this exact moment], awkward moments, relatable animation, funny animation, animated shorts, relatable comedy, overthinking, social anxiety humor, cartoon comedy, milo and his brain, milo and brain

**Pinned comment:** [two or three choices, or the hidden clue in the first frame]
''')
