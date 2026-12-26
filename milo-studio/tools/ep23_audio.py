"""Episode 23, one percent. usage (from milo-studio): python3 tools/ep23_audio.py"""
from mixkit import *
SCRIPT = [
    ('milo1', .1, 'One percent!'), ('brain1', .4, 'Nobody breathe.'), ('milo2', .25, 'What do I do?'), ('brain2', .2, 'Dim the screen.'), ('milo3', .7, "I can't see it."), ('brain3', .25, 'Tell everyone. Quick!'),
    ('milo4', .4, 'Dying. Bye. Send!'), ('milo5', 1.35, 'What is that?'), ('brain4', .3, "A tree. It's free."), ('gus1', 1.6, "Milo! You're alive!"), ('grandma1', .3, 'You look so good, dear.'), ('milo6', .4, 'It was my phone!'),
    ('denise1', .45, 'Stand back.'), ('denise2', .5, 'Clear!'), ('brain5', 1.0, "It's breathing!")]
ev = lambda a, e: dict(freeze=a['brain1'] - .25, dim=e['brain2'] + .15, unfreeze=e['brain3'] + .12, send=e['milo4'] + .02, dead=e['milo4'] + .3, tree=a['milo5'] - .3, come=e['brain4'] + .3, funeral=a['gus1'] - .2, medic=a['denise1'] - .2, zap=e['denise2'] + .08, tail=e['brain5'] + 1.2)
m = Mix('23', SCRIPT, ev, stops=[('freeze', 'unfreeze')], hush=[('dead', 'funeral'), ('medic', 'zap')], keys=-4, step=.22); E, at, end = m.E, m.at, m.end
low = lambda w: (m.beep(w, 880, .11, .12), m.beep(w + .14, 660, .16, .12))
low(E['tail']); m.whoosh(E['freeze'] + .1, at['milo2'] - .08, at['brain2'] - .08, at['milo3'] - .08, at['brain3'] - .08, E['unfreeze'], E['tree'], at['brain4'] - .08, E['funeral'], at['grandma1'] - .1, at['milo6'] - .1, E['medic'], at['brain5'] - .1); m.pop(E['freeze'] + .1); m.tone(lambda u: 700 * u - 500 * u ** 2, .4, .01, .2, .12, E['dim'])
t = at['milo4']
while t < E['send'] - .04: m.tap(t, 3200, .12, 60 + int(t * 9)); t += .09
m.whoosh(E['send'], d=.35, g=.2); m.tone(lambda u: 600 * u - 380 * u ** 2, .6, .01, .3, .2, E['dead'])
for k, f in enumerate((2300, 2800, 2500, 3100, 2400, 2900)): m.beep(E['tree'] + .1 + .33 * k, f, .06, .04, 0); m.beep(E['tree'] + .18 + .33 * k, f * 1.15, .05, .03, 0)
m.siren(E['come'], 1.5, .08); m.beep(at['denise2'] - .4, 500, .35, .05, 0); m.buzz(E['zap'], .28, 95, .4, 60, 6000, .01); m.thud(E['zap'], 60, .5); m.ping(E['zap'] + .42, .15, (784, 1047, 1319))
m.finish()
