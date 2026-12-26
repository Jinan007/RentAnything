"""Episode 19, the birthday. The guests play it on kazoos. usage (from milo-studio): python3 tools/ep19_audio.py"""
from mixkit import *
SCRIPT = [
    ('milo1', .1, 'What do I do?'), ('brain1', 1.05, 'Smile.'), ('milo2', .25, 'For how long?'), ('brain2', .25, 'Nobody knows.'), ('milo3', .35, 'What about my hands?'), ('brain3', .2, 'Hide them.'), ('brain4', .6, 'No. Clap.'), ('milo4', .5, 'For myself?'), ('brain5', .25, 'Now sing.'),
    ('milo5', 1.0, 'Happy birthday to me...'), ('grandma1', .45, 'Oh, bless him.'), ('gus1', .3, 'Make a wish!'), ('milo6', .4, 'I wish this was over.'), ('brain6', 1.3, "We're free!"), ('denise1', 1.15, "I wasn't recording."), ('gus2', .5, 'One more time!')]
ev = lambda a, e: dict(start=0, freeze=a['brain1'] - .25, hide=a['brain3'] + .1, clap=a['brain4'] + .2, unfreeze=e['brain5'] + .1, quiet=e['milo5'] + .3, blow=e['milo6'] + .12, dark=e['milo6'] + .5, light=e['brain6'] + .3, tail=e['gus2'] + 1.2)
m = Mix('19', SCRIPT, ev, stops=[('freeze', 'unfreeze')], hush=[('start', 'freeze'), ('unfreeze', 'quiet'), ('dark', 'light')], keys=-1, step=.22, kick=.05); E, at, end = m.E, m.at, m.end
SONG = [(67, .75), (67, .25), (69, 1), (67, 1), (72, 1), (71, 2), (67, .75), (67, .25), (69, 1), (67, 1), (74, 1), (72, 2)]  # Good Morning to All, 1893
def play(when, until, notes=SONG, beat=.3):
    t = when; out = []
    for n, b in notes:
        if t + b * beat * .6 > until: break
        out.append((n, b)); t += b * beat
    m.tune(when, out, beat, g=.1); m.tune(when + .03, [(n - 12, b) for n, b in out], beat, g=.07, detune=.012)
play(.0, E['freeze']); play(E['unfreeze'], E['quiet'] - .05, SONG[6:] + SONG[:6]); play(E['tail'] - .1 + .4, m.dur, SONG[:2])
m.whoosh(E['freeze'] + .1, at['milo2'] - .08, at['brain2'] - .08, at['milo3'] - .08, at['brain3'] - .08, at['milo4'] - .08, at['brain5'] - .08, E['unfreeze'], at['grandma1'] - .1, at['gus1'] - .1, at['milo6'] - .1, at['denise1'] - .1, at['gus2'] - .1); m.pop(E['freeze'] + .1)
m.rustle(E['hide'], .2, .16, 61); t = E['clap'] + .25
while t < E['quiet'] - .1: m.tap(t, 1500, .26, 62); t += .3
m.rustle(E['blow'], .4, .5, 63); m.tap(E['dark'], 2400, .4, 64); m.thud(E['dark'], 70, .3); m.pop(E['dark'] + .3, 320, .14); m.pop(at['brain6'] + .15, 500, .2); m.cheer(at['brain6'] + .1, .7, .06)
m.tap(E['light'], 2600, .45, 65); [m.rustle(E['light'] + .16 + .1 * k, .12, .16, 66 + k) for k in range(4)]; m.beep(at['denise1'] - .1, 1900, .07, .09); m.cheer(at['gus2'] + .1, 1.2, .1)
m.finish()
