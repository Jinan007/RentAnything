"""Episode 22, the dentist. usage (from milo-studio): python3 tools/ep22_audio.py"""
from mixkit import *
SCRIPT = [
    ('denise1', .1, 'Any plans this weekend?'), ('milo1', .2, 'Ah gah gah.'), ('brain1', .5, 'She wants an answer.'), ('milo2', .2, 'My mouth is full!'), ('brain2', .25, 'Use your eyebrows.'),
    ('denise2', 1.15, 'A wedding? Yours?'), ('milo3', .25, 'Gah! Ah! Ah!'), ('denise3', .3, "Everybody! He's getting married!"), ('grandma1', .4, 'Congratulations, dear!'), ('gus1', .3, "I'm the best man?!"), ('brain3', .45, 'We need a suit.'), ('milo4', .2, 'Ah gah gah!'), ('brain4', .25, 'Happy tears.'),
    ('denise4', .5, 'And rinse.'), ('milo5', .75, "I'm not getting married!"), ('denise5', .5, 'Then whose cake is this?'), ('milo6', .5, 'Is it vanilla?'), ('denise6', .55, 'Sugar? Open wide.')]
ev = lambda a, e: dict(freeze=a['brain1'] - .25, unfreeze=e['brain2'] + .12, news=a['denise3'] - .1, party=a['grandma1'] - .2, freeze2=a['brain3'] - .2, unfreeze2=e['brain4'] + .12, rinse=e['denise4'] + .05, stop=a['denise5'] - .35, tail=e['denise6'] + 1.25)
m = Mix('22', SCRIPT, ev, stops=[('freeze', 'unfreeze'), ('freeze2', 'unfreeze2')], hush=[('stop', 'tail')], keys=4, step=.23); E, at, end = m.E, m.at, m.end
def drill(a, b, f=620): m.buzz(a, b - a, f, .06, 30, 5200, .08)
drill(E['tail'], m.dur + .1, 640); drill(end['denise1'] - .1, E['freeze'], 700); drill(at['milo3'], at['denise3'] - .1, 760)
m.whoosh(E['freeze'] + .1, at['milo2'] - .08, at['brain2'] - .08, E['unfreeze'], at['denise2'] - .08, at['milo3'] - .08, E['news'], E['party'], at['gus1'] - .1, E['freeze2'] + .1, at['milo4'] - .08, at['brain4'] - .08, E['unfreeze2'], at['milo5'] - .1, at['denise5'] - .3, at['milo6'] - .1, at['denise6'] - .1, E['tail'] - .05); m.pop(E['freeze'] + .1); m.pop(E['freeze2'] + .1)
[m.pop(E['unfreeze'] + .12 + .14 * k, 300 + 130 * (k % 3), .16) for k in range(6)]; m.cheer(E['party'], 2.0, .13); [m.ting(E['party'] + .22 * k, (1047, 1319, 1568, 2093)[k % 4], .07) for k in range(6)]; m.slurp(E['rinse'], .4, .2); m.pop(E['rinse'] + .45, 200, .2); m.thud(at['denise5'] - .1, 90, .35)
m.finish()
