"""Gera as falas em audio/vozes/ com o Kokoro (voz sintética gratuita).

Precisa de: pip install kokoro-onnx soundfile scipy
E, nesta pasta, dos arquivos de https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX :
  onnx/model.onnx  ->  model.onnx
  voices/pm_alex.bin e voices/pm_santa.bin
Uso: python gerar_vozes.py
"""
import os
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
from kokoro_onnx import Kokoro

os.chdir(os.path.dirname(os.path.abspath(__file__)))
SR, OUT = 24000, 48000
vozes = {v: np.fromfile(v + '.bin', dtype=np.float32).reshape(-1, 1, 256) for v in ('pm_alex', 'pm_santa')}
np.savez('vozes.npz', **vozes); os.replace('vozes.npz', 'voices.bin')
k = Kokoro('model.onnx', 'voices.bin')
A, B = k.voices['pm_alex'], k.voices['pm_santa']
VOZ = {'j': A, 's': B * .8 + A * .2}


def tratar(a, quem):
    """Jovem um pouco mais agudo; senhor mais grave, com leve tremor de idade."""
    a = resample_poly(a.astype(float), 2, 1); f = 1.09 if quem == 'j' else .84
    n = int(len(a) / f); i = np.arange(n) * f
    if quem == 's':
        t = np.arange(n) / OUT; i = i + .00022 * OUT * np.sin(2 * np.pi * 5.1 * t + .7 * np.sin(2 * np.pi * .9 * t))
    b = np.interp(np.clip(i, 0, len(a) - 1), np.arange(len(a)), a)
    if quem == 's':
        b = b + .30 * sosfilt(butter(1, 190, 'low', fs=OUT, output='sos'), b)
        b = .55 * b + .45 * sosfilt(butter(1, 5200, 'low', fs=OUT, output='sos'), b)
    b = b * (.115 / np.sqrt((b[abs(b) > .02] ** 2).mean()))
    return np.tanh(b * 1.1) / 1.1


# (arquivo, quem, texto, velocidade, o texto já é fonema?)
FALAS = [('1a', 'j', 'Sabe o que é pior?', .90, False),
         ('1b', 'j', 'Eu tô fazendo a mesma lista de metas do ano passado.', .92, False),
         ('2', 's', 'E por que tá fazendo outra?', .97, False),
         ('3', 'j', 'Porque eu não cumpri nenhuma.', .84, False),
         ('4', 's', 'Quando eu tinha a sua idade, também achava que tinha muito tempo.', .93, False),
         ('5', 'j', 'E o senhor não tinha?', .86, False),
         ('6a', 's', 'tʃˈiɲæ.', .82, True),  # "Tinha."
         ('6b', 's', 'Esse foi o problema.', .86, False),
         ('7', 's', 'A gente desperdiça com mais facilidade aquilo que acredita que nunca vai acabar.', .90, False)]
os.makedirs('vozes', exist_ok=True)
for nome, quem, texto, vel, fonema in FALAS:
    a, _ = k.create(texto, voice=VOZ[quem], speed=vel, lang='pt-br', is_phonemes=fonema)
    b = tratar(a, quem); sf.write(f'vozes/{nome}.wav', b, OUT); print(nome, round(len(b) / OUT, 2), 's')
