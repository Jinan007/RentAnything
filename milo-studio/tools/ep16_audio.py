"""Episode 16, leaving without buying. usage (from milo-studio): python3 tools/ep16_audio.py"""
from mixkit import *
SCRIPT = [
    ('milo1', .1, "I didn't buy anything."), ('brain1', .45, 'She thinks we stole.'), ('milo2', .2, "But I didn't!"), ('brain2', .2, "That's what thieves say."), ('brain3', .4, 'Walk innocent.'), ('milo3', .15, 'How?'), ('brain4', .2, 'Slower. Now whistle.'),
    ('denise1', 2.3, 'Can I help you?'), ('milo4', .2, 'I have nothing!'), ('denise2', .7, "I didn't ask."), ('grandma1', .45, 'You dropped this, dear.'), ('milo5', .4, "That's not mine!"), ('brain5', .95, 'Buy it. Buy everything!'),
    ('denise3', 1.0, "That's ninety dollars."), ('brain6', .35, "Now we're innocent."), ('milo6', .35, 'Can I return it?'), ('denise4', .35, 'All of it?'), ('milo7', .3, 'All of it.')]
ev = lambda a, e: dict(freeze=a['brain1'] - .25, unfreeze=e['brain4'] + .12, stop=a['denise1'] - .1, give=e['grandma1'] - .5, alarm=e['milo5'] + .04, freeze2=a['brain5'] - .2, unfreeze2=e['brain5'] + .1, till=e['brain5'] + .12, tail=e['milo7'] + 1.2)
m = Mix('16', SCRIPT, ev, stops=[('freeze', 'unfreeze'), ('freeze2', 'unfreeze2')], hush=[('unfreeze', 'stop'), ('alarm', 'freeze2')], keys=-2, step=.23); E, at, end = m.E, m.at, m.end
m.whoosh(E['freeze'] + .1, at['milo2'] - .08, at['brain2'] - .08, at['milo3'] - .08, at['brain4'] - .08, E['unfreeze'], at['denise1'] - .1, at['milo4'] - .1, at['grandma1'] - .1, at['brain5'] - .1, E['till'], at['brain6'] - .08, at['milo6'] - .08, E['tail']); m.pop(E['freeze'] + .1); m.pop(E['freeze2'] + .1)
m.tune(E['unfreeze'] + .12, [(79, 1), (76, 1), (79, 1), (84, 2), (79, 1), (77, 1), (74, 1.4), (73, 1.3)], .19, 'whistle', .13); m.steps(E['unfreeze'] + .1, 5, .42, .24)
m.rustle(at['milo4'] - .05, .4, .2, 71); m.tap(at['milo4'] + .45, 3000, .25, 72); m.tap(at['milo4'] + .6, 1800, .2, 73); m.tap(E['give'] + .3, 900, .35, 74)
[m.beep(E['alarm'] + .17 * k, 980 if k % 2 else 1310, .15, .15) for k in range(5)]
[m.beep(E['till'] + .07 * k, 1500, .05, .08) for k in range(8)]; [m.thud(E['till'] + .04 + .07 * k, 100 + 9 * (k % 3), .22, .1) for k in range(8)]; m.ting(at['denise3'] + .5, 1700, .13); m.rustle(at['brain6'] - .1, .6, .1, 75)
[m.tap(at['milo6'] + .1 * k, 1300, .12, 76 + k) for k in range(3)]; [m.thud(end['milo7'] + .1 + .09 * k, 140 - 9 * k, .22, .1) for k in range(7)]
m.finish()
