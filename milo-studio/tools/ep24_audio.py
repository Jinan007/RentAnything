"""Episode 24, home alone. usage (from milo-studio): python3 tools/ep24_audio.py"""
from mixkit import *
SCRIPT = [
    ('milo1', .7, 'What was that?'), ('brain1', .4, 'A burglar.'), ('milo2', .2, 'Or the fridge?'), ('brain2', .2, 'A burglar in the fridge.'), ('milo3', .25, 'Should I look?'), ('brain3', .2, 'No. Hide your feet.'), ('milo4', .2, 'Why my feet?'), ('brain4', .2, 'The blanket is armor.'),
    ('milo5', 1.05, 'I have a dog! Woof!'), ('gus1', .6, 'Woof?'), ('brain5', .35, 'He has a dog too!'), ('gus2', .85, 'You gave me a key.'), ('milo6', .35, 'How long were you here?'), ('gus3', .25, 'Since Tuesday.'), ('grandma1', .5, 'Since March, dear.'), ('denise1', .7, "I'm trying to work."),
    ('milo7', .4, 'I live alone!'), ('brain6', .25, 'Apparently not.'), ('milo8', .3, 'Everybody out!'), ('brain7', 1.15, 'Finally. Alone.')]
ev = lambda a, e: dict(start=0, freeze=a['brain1'] - .25, unfreeze=e['brain4'] + .12, thump=e['brain4'] + .35, light=a['gus2'] - .4, gran=a['grandma1'] - .15, under=a['denise1'] - .35, out=e['milo8'] + .12, dark=e['milo8'] + .55, tail=e['brain7'] + 1.2)
m = Mix('24', SCRIPT, ev, stops=[('freeze', 'unfreeze')], hush=[('start', 'freeze'), ('unfreeze', 'light'), ('out', 'tail')], keys=-6, step=.24); E, at, end = m.E, m.at, m.end
def thump(w, g=.8): m.thud(w, 62, g, .4); m.thud(w + .03, 95, g * .5, .2); m.tap(w, 420, g * .4, 77)
thump(E['tail'] + .02); thump(E['thump'], .7); thump(E['thump'] + .32, .55)
m.whoosh(E['freeze'] + .1, at['milo2'] - .08, at['brain2'] - .08, at['milo3'] - .08, at['brain3'] - .08, at['milo4'] - .08, at['brain4'] - .08, E['unfreeze'], at['gus1'] - .1, at['brain5'] - .08, at['milo6'] - .08, at['gus3'] - .08, E['gran'], E['under'], at['milo7'] - .08, at['milo8'] - .08); m.pop(E['freeze'] + .1); m.pop(at['brain5'] - .1); m.pop(E['dark'] + .4, 260, .12)
m.squeak(E['light'] - .3, .3, 300, 420, .07); m.tap(E['light'], 2600, .5, 78); m.crunch(end['gus2'] + .02, .3, .2); [m.tap(E['gran'] + .16 * k, 2900, .12, 80 + k) for k in range(6)]; m.rustle(E['under'], .3, .2, 85); m.steps(E['out'], 6, .09, .25); m.tap(E['dark'], 2300, .5, 86)
m.finish()
