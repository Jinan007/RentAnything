"""Episode 21, the door. usage (from milo-studio): python3 tools/ep21_audio.py"""
from mixkit import *
SCRIPT = [
    ('milo1', .1, "He's so far away."), ('brain1', .45, 'You already held it.'), ('milo2', .2, 'Can I let go?'), ('brain2', .2, 'He saw you.'), ('milo3', .25, 'So I just wait?'), ('brain3', .2, "Smile. Don't blink."),
    ('gus1', .5, "I'm coming!"), ('milo4', .3, 'I made him run!'), ('grandma1', .5, 'Thank you, young man.'), ('milo5', .4, "I don't work here."), ('denise1', .4, "You're late."), ('milo6', .25, "I don't work here!"), ('denise2', .25, 'Nobody does.'),
    ('brain4', .75, 'We got a job!'), ('milo7', 1.7, 'Is he here yet?'), ('gus2', .45, 'Thanks! Wrong building.'), ('brain5', .55, 'Let go. Now.'), ('milo8', .3, "Wait. Someone's coming.")]
ev = lambda a, e: dict(freeze=a['brain1'] - .25, unfreeze=e['brain3'] + .12, run=a['gus1'] - .2, tip=e['grandma1'] - .25, boss=a['denise1'] - .15, hat=e['denise2'] + .1, lapse=e['brain4'] + .15, night=a['milo7'] - .25, leave=e['gus2'] + .05, dawn=a['brain5'] - .2, tail=e['milo8'] + 1.25)
m = Mix('21', SCRIPT, ev, stops=[('freeze', 'unfreeze')], keys=1, step=.22); E, at, end = m.E, m.at, m.end
m.whoosh(E['freeze'] + .1, at['milo2'] - .08, at['brain2'] - .08, at['milo3'] - .08, at['brain3'] - .08, E['run'], at['milo4'] - .08, at['grandma1'] - .15, at['milo5'] - .08, E['boss'], at['milo6'] - .08, at['denise2'] - .08, at['brain4'] - .1, at['gus2'] - .2, E['dawn'], E['tail'] - .5); m.whoosh(E['lapse'], d=1.3, g=.2); m.pop(E['freeze'] + .1); m.pop(at['brain4'] - .1)
[m.tap(E['run'] + .17 * k, 900, .06 + .008 * k, 80 + k) for k in range(8)]; m.steps(at['grandma1'] - .1, 4, .3, .14); m.ting(E['tip'], 2300, .16); m.ting(E['tip'] + .12, 2800, .1); m.thud(E['hat'] + .16, 100, .4); m.ping(at['brain4'] - .05, .1)
[m.beep(E['lapse'] + .15 + .16 * k, 2600, .03, .06, 0) for k in range(7)]; m.steps(at['gus2'] - .5, 3, .2, .3); m.steps(E['leave'], 4, .22, .2); m.squeak(.02, .3, 420, 520, .04)
m.finish()
