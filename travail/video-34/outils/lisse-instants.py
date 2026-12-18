"""Rend les instants des mots croissants. Les mots calés sur la fin d'un
silence (début de phrase) sont les repères sûrs : quand des mots qui les
suivent tombent avant eux, on les répartit au prorata des lettres entre ce
repère et le premier mot suivant qui laisse assez de place.
Usage : lisse-instants.py source.json sortie.json"""
import json, re, sys
D = json.load(open(sys.argv[1])); W = D['mots']
def n(m): return max(1, len(re.sub(r'[^\w]', '', m)))
corr = 0; j = 1
while j < len(W):
    if W[j]['t'] < W[j-1]['t'] + 0.04:
        k = j + 1
        while k < len(W) and W[k]['t'] < W[j-1]['t'] + 0.07 * sum(n(W[q]['m']) for q in range(j-1, k)): k += 1
        if k >= len(W): break
        a, b = W[j-1]['t'], W[k]['t']; tot = sum(n(W[q]['m']) for q in range(j-1, k)); acc = n(W[j-1]['m'])
        for q in range(j, k):
            W[q]['t'] = round(a + (b - a) * acc / tot, 3); acc += n(W[q]['m']); corr += 1
        j = k
    j += 1
for i in range(len(W)):
    nx = W[i+1]['t'] if i + 1 < len(W) else W[i]['f']
    W[i]['f'] = round(max(W[i]['t'] + 0.05, min(W[i]['f'], nx) if W[i]['f'] > W[i]['t'] else nx), 3)
json.dump(D, open(sys.argv[2], 'w'), ensure_ascii=False)
print('mots replacés', corr, '; restants', sum(1 for i in range(1, len(W)) if W[i]['t'] < W[i-1]['t'] + 0.02))
