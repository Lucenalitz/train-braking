# Simulador de frenagem de trem

Mostra, para quem não é da ferrovia, por que um trem precisa de tanta distância para parar.

## Como rodar (Python 3.11+)

```bash
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py      # http://127.0.0.1:5000
python -m pytest
```

A interface carrega Chart.js e a fonte de CDNs, portanto precisa de internet.

## Entradas

| Entrada | Unidade | Faixa |
|---|---|---|
| Velocidade inicial | km/h | 10 a 200 |
| Massa total | t | 50 a 2000 |
| Força total de frenagem | kN | 10 a 3000 |
| Inclinação (+ subida, − descida) | ‰ | −60 a 60 |
| Aderência μ | — | 0,03 a 0,4 |
| Tempo de resposta (padrão 2) | s | 0 a 10 |

Valores de μ usados (ilustrativos e didáticos): **0,15** via seca, **0,08** via molhada.

A força é **total** (kN), e não por tonelada: com força em kN/t, a massa se cancela em
$F/(M\rho)$ e não muda o resultado. A interface mostra o equivalente em kN/t.

## Fórmulas

1. Tempo de resposta (o trem mantém $v_0$):
$$d_r = v_0 \, t_r$$
2. Desaceleração de freio, com $\rho = 1{,}08$ e $g = 9{,}81\ \text{m/s}^2$ ($F$ em kN, $M$ em t):
$$a_{freio} = \min\left(\frac{F_{freio}}{M\rho},\ \frac{\mu g}{\rho}\right)$$
3. Correção de rampa, com $i$ em ‰, **positivo para descida** (é o oposto do sinal digitado na interface; o código faz a inversão):
$$a_{liq} = a_{freio} - g\,\frac{i}{1000}$$
4. Distância de frenagem, se $a_{liq} > 0$ (senão o trem não para):
$$d_f = \frac{v_0^2}{2\,a_{liq}}$$
5. Totais:
$$d = d_r + d_f \qquad t = t_r + \frac{v_0}{a_{liq}}$$

Sobre o limite de aderência: dividir $\mu g$ por $\rho$ é uma escolha conservadora. Em rigor,
a inércia de rotação é absorvida pelo freio antes do contato roda-trilho, e o limite seria
próximo de $\mu g$.

## Exemplo conferível

160 km/h, 200 t, 194,4 kN, sem rampa, via seca, $t_r = 2$ s.

1. $v_0 = 160 / 3{,}6 = 44{,}444$ m/s
2. $d_r = 44{,}444 \times 2 = 88{,}89$ m
3. $F/(M\rho) = 194{,}4 / (200 \times 1{,}08) = 194{,}4 / 216 = 0{,}9$ m/s²
4. Limite: $0{,}15 \times 9{,}81 / 1{,}08 = 1{,}3625$ m/s², logo $a_{freio} = 0{,}9$
5. Sem rampa: $a_{liq} = 0{,}9$ m/s²
6. $v_0^2 = 1975{,}31$ e $d_f = 1975{,}31 / 1{,}8 = 1097{,}39$ m
7. $d = 88{,}89 + 1097{,}39 = \mathbf{1186{,}28}$ **m**
8. $t = 2 + 44{,}444 / 0{,}9 = 51{,}38$ s

Com descida de 10 ‰: $a_{liq} = 0{,}9 - 0{,}0981 = 0{,}8019$ m/s²,
$d_f = 1975{,}31 / 1{,}6038 = 1231{,}64$ m e $d = 1320{,}53$ m.

## Simplificações

Não são modelados: frenagem pneumática em composição longa, distribuição de força entre
vagões, perfil de rampa variável, curvas, resistência ao rolamento e frenagem regenerativa.
Também não há rampa de subida da pressão de freio: após $t_r$, a força total age de uma vez.
Durante $t_r$, a rampa da via é ignorada (a velocidade fica constante).

## Aviso

Este simulador é **educativo**. Não serve para decisões operacionais ou de segurança ferroviária.
