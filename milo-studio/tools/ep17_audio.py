"""Episode 17, love you. The loop answers Denise's last line. usage (from milo-studio): python3 tools/ep17_audio.py"""
from mixkit import *
SCRIPT = [
    ('milo1', .1, 'Okay, bye. Love you.'), ('brain1', .5, 'You said WHAT?'), ('milo2', .2, 'It slipped out!'), ('brain2', .25, 'Say it to everyone.'), ('milo3', .15, 'Why?'), ('brain3', .2, "Then it's just manners."),
    ('milo4', .5, 'Love you, Gus!'), ('gus1', .3, 'Love you too, man!'), ('brain4', .3, "It's working."), ('milo5', .4, 'Love you, printer!'), ('grandma1', 1.15, 'Love you too, dear.'),
    ('brain5', 1.35, 'We changed the company.'), ('denise1', .7, 'Milo. My office.'), ('brain6', .95, "She's going to say it back."), ('denise2', .6, 'Never say that again.'), ('milo6', .3, 'Understood.'), ('denise3', .6, 'Okay, bye.')]
ev = lambda a, e: dict(freeze=a['brain1'] - .25, unfreeze=e['brain3'] + .12, hug=a['gus1'] - .06, heart=e['milo5'] + .12, tea=a['grandma1'] - .25, party=e['grandma1'] + .15, dead=a['denise1'] - .25, freeze2=a['brain6'] - .3, unfreeze2=a['denise2'] - .2, tail=e['denise3'] + 1.25)
m = Mix('17', SCRIPT, ev, stops=[('freeze', 'unfreeze'), ('freeze2', 'unfreeze2')], hush=[('dead', 'freeze2')], keys=0, step=.22, kick=.05); E, at, end = m.E, m.at, m.end
m.whoosh(E['freeze'] + .1, at['milo2'] - .08, at['brain2'] - .08, at['milo3'] - .08, at['brain3'] - .08, E['unfreeze'], E['hug'], at['brain4'] - .08, at['milo5'] - .1, E['heart'] - .04, E['tea'], E['party'], at['brain5'] - .1, E['dead'], E['freeze2'], at['denise2'] - .1, at['milo6'] - .08, at['denise3'] - .08); m.pop(E['freeze'] + .1); m.pop(E['freeze2'] + .1)
m.thud(E['hug'] + .1, 85, .4); m.ping(at['brain4'] - .05, .09); [m.buzz(E['heart'] + .16 * k, .13, 240 + 40 * (k % 2), .1, 5, 2600, .02) for k in range(5)]; m.ting(E['heart'] + .84, 1500, .1)
[m.tap(E['tea'] + .13 * k, 3600, .14, 80 + k) for k in range(4)]; m.cheer(E['party'], 1.9, .13); [m.pop(E['party'] + .12 * k, 280 + 50 * k, .1) for k in range(6)]; m.ping(E['party'] + .1, .1, (1047, 1319, 1568))
m.buzz(E['dead'] - .02, .2, 90, .16, 20, 1400, .02); m.tap(at['denise2'] - .1, 1700, .3, 90); [m.tap(end['denise3'] + .35 + .3 * k, 2700, .16, 92 + k) for k in range(3)]
m.finish()
