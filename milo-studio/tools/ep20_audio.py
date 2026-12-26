"""Episode 20, the silent room. usage (from milo-studio): python3 tools/ep20_audio.py"""
from mixkit import *
SCRIPT = [
    ('milo1', .95, "That wasn't me."), ('brain1', .45, 'Everyone heard it.'), ('milo2', .2, "It's my stomach!"), ('brain2', .2, 'Blame the chair.'), ('milo3', .2, "Chairs don't growl."), ('brain3', .25, 'Make it squeak.'),
    ('denise1', 1.2, 'Quiet, please.'), ('brain4', 1.15, 'Feed it. Silently.'), ('denise2', 1.2, 'Is that a chip?'), ('milo4', .3, "It's a bookmark."), ('gus1', 1.15, 'That one was me!'), ('brain5', .3, 'A hero.'),
    ('grandma1', .5, 'Soup, anyone?'), ('denise3', .35, 'No food in here.'), ('milo5', 1.35, "Nobody's hungry now."), ('brain6', .3, 'Nobody with soup.')]
ev = lambda a, e: dict(start=0, quiet=.8, freeze=a['brain1'] - .25, unfreeze=e['brain3'] + .12, stop=a['denise1'] - .1, growl2=e['denise1'] + .1, freeze2=a['brain4'] - .2, unfreeze2=e['brain4'] + .12, bite=e['brain4'] + .45, growl3=e['milo4'] + .15, soup=a['grandma1'] - .2, slurp=e['denise3'] + .1, tail=e['brain6'] + 1.15)
m = Mix('20', SCRIPT, ev, stops=[('freeze', 'unfreeze'), ('freeze2', 'unfreeze2')], hush=[('start', 'freeze'), ('unfreeze', 'freeze2'), ('unfreeze2', 'soup'), ('tail', 'tail')], keys=-3, step=.24); E, at, end = m.E, m.at, m.end
m.growl(E['tail'], m.dur - E['tail'] + .75, .5); m.growl(E['growl2'], .95, .5, 5); m.growl(E['growl3'], .95, .42, 9)
m.whoosh(E['freeze'] + .1, at['milo2'] - .08, at['brain2'] - .08, at['milo3'] - .08, at['brain3'] - .08, E['unfreeze'], E['stop'], at['brain4'] - .1, E['unfreeze2'], at['denise2'] - .1, at['gus1'] - .1, E['soup'], at['denise3'] - .08, E['slurp'], at['milo5'] - .08); m.pop(E['freeze'] + .1); m.pop(E['freeze2'] + .1)
[m.squeak(E['unfreeze'] + .12 + .3 * k, .24, 820 + 130 * k, 1300 + 200 * k, .13) for k in range(3)]; m.rustle(E['unfreeze2'] + .02, .3, .2, 71); m.crunch(E['bite'], .55, .5); m.ping(at['gus1'] - .06, .1); m.cheer(at['brain5'], .8, .06)
m.tap(E['soup'] + .1, 900, .25, 72); m.ting(E['soup'] + .15, 1500, .1); [m.slurp(E['slurp'] + .1 + .28 * k, .5, .16, 3 + k) for k in range(4)]
m.finish()
