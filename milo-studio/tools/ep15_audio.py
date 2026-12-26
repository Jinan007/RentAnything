"""Episode 15, the blender. usage (from milo-studio): python3 tools/ep15_audio.py"""
from mixkit import *
SCRIPT = [  # id, gap after the previous line, words
    ('milo1', .1, 'What?'), ('milo2', 1.15, 'What?'), ('brain1', 1.3, "That's two whats."), ('milo3', .2, 'I need one more.'), ('brain2', .2, 'Three is illegal.'),
    ('milo4', .3, 'So what do I do?'), ('brain3', .2, 'Say yes. Big smile.'), ('milo5', .4, 'Yes!'), ('gus1', .15, 'You mean it?!'), ('brain4', .4, "He's happy. We're geniuses."),
    ('milo6', .95, 'What did I say yes to?'), ('grandma1', .3, 'Good luck, sweetheart.'), ('milo7', .3, 'It says forty-two kilometers.'), ('brain5', .4, 'So ask him. Casually.'), ('milo8', .4, 'Gus! Why are we here?')]
ev = lambda a, e: dict(b1=e['milo1'] + .08, b1e=a['milo2'] - .06, b2=e['milo2'] + .08, freeze=a['brain1'] - .22, unfreeze=a['milo5'] - .16, race=a['milo6'] - .4, freeze2=a['brain5'] - .22, unfreeze2=a['milo8'] - .16, horn=e['milo8'] + .16, tail=e['milo8'] + 1.4)
m = Mix('15', SCRIPT, ev, stops=[('freeze', 'unfreeze'), ('freeze2', 'unfreeze2')], hush=[('horn', 'tail')], tail=9, keys=2, step=.21); E, at, end = m.E, m.at, m.end
blend = lambda a, b: m.buzz(a, b - a, 172, .3, 9, 5200, .09)
blend(E['tail'], m.dur + .22); blend(E['b1'], E['b1e']); blend(E['b2'], E['freeze'])
m.whoosh(E['freeze'] + .1, at['milo3'] - .08, at['brain2'] - .08, E['unfreeze'], at['gus1'] - .08, at['milo6'] - .45, at['grandma1'] - .08, at['milo7'] - .08, at['brain5'] - .1, E['unfreeze2'], E['horn'] - .06, E['tail'] - .1); m.pop(E['freeze'] + .1); m.pop(E['freeze2'] + .1)
m.ping(at['milo5'] + .1); [m.tap(at['gus1'] + .06 * k, 2200, .2, 60 + k) for k in range(6)]; m.thud(at['gus1'] + .3, 70, .35)
m.cheer(E['race'], 2.6, .13); m.cheer(E['unfreeze2'], .9, .1, 9); [m.rustle(E['race'] + .2 + .5 * k, .3, .06, 80 + k) for k in range(3)]
[m.thud(at['milo7'] + .1 + .3 * k, 58, .3, .16) for k in range(4)]; m.horn(E['horn'], E['tail'] - E['horn'] - .06, 440, .26)
m.finish()
