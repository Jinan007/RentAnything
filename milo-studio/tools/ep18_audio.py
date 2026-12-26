"""Episode 18, the photo from 2016. usage (from milo-studio): python3 tools/ep18_audio.py"""
from mixkit import *
SCRIPT = [
    ('milo1', .1, 'I liked her photo.'), ('brain1', .35, 'So?'), ('milo2', .2, "It's from 2016."), ('brain2', .4, 'We have to move.'), ('milo3', .35, "I'll unlike it."), ('brain3', .55, 'Now you look sneaky.'), ('brain4', .35, 'Like all of them.'), ('milo4', .15, 'All of them?'), ('brain5', .2, "Then it's a hobby."),
    ('milo5', 1.95, "Who's this?"), ('grandma1', .4, "That's my wedding, dear."), ('brain6', .4, 'Throw the phone!'), ('denise1', 1.35, 'You dropped this.'), ('milo6', .95, 'She liked my photo!'), ('brain7', .3, 'Which one?'), ('milo7', .35, '...2016.'), ('brain8', .7, "She's one of us."), ('milo8', .4, 'Let me see hers again.')]
ev = lambda a, e: dict(freeze=e['milo2'] + .1, unlike=e['milo3'] + .06, unfreeze=e['brain5'] + .1, wed=a['milo5'] - .25, throw=e['brain6'] + .02, back=a['denise1'] - .3, ding=e['denise1'] + .4, show=a['milo7'] - .1, freeze2=a['brain8'] - .2, unfreeze2=a['milo8'] - .16, tail=e['milo8'] + 1.2)
m = Mix('18', SCRIPT, ev, stops=[('freeze', 'unfreeze'), ('freeze2', 'unfreeze2')], hush=[('wed', 'back')], keys=3, step=.21); E, at, end = m.E, m.at, m.end
like = lambda w, g=.14: (m.pop(w, 420, g), m.ting(w + .03, 1500, g * .5))
like(0, .22); like(E['tail'] + .06, .1); m.pop(E['unlike'], 180, .16); m.tone(lambda u: 500 * u - 700 * u ** 2, .25, .004, .1, .12, E['unlike'])
m.whoosh(at['brain1'] - .08, E['freeze'] + .1, at['milo3'] - .08, at['brain3'] - .08, at['milo4'] - .08, E['unfreeze'], E['wed'], at['grandma1'] - .1, at['brain6'] - .08, E['back'], at['brain7'] - .08, E['show'], E['unfreeze2']); m.whoosh(E['throw'], d=.6, g=.3); m.pop(E['freeze'] + .15); m.pop(E['freeze2'] + .1)
t = E['unfreeze'] + .1; g = .2
while t < E['wed'] - .05: m.pop(t, 380 + 420 * (t - E['unfreeze']) / 1.8, .11); t += g; g = max(.045, g * .86)
m.tap(E['throw'] + .48, 3200, .5, 81); [m.ting(E['throw'] + .5 + .05 * k, 2300 + 370 * k, .06) for k in range(4)]; m.thud(E['throw'] + .46, 90, .4)
[m.buzz(E['back'] + .02 + .22 * k, .16, 520 + 60 * k, .05, 60, 2000, .02) for k in range(2)]; m.ping(E['ding'], .2); m.ping(E['show'], .1, (784, 659))
m.finish()
