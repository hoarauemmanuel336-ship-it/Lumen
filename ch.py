#!/usr/bin/env python3
"""ch.py MOTIF FICHIER… : cherche une expression régulière et montre 150 signes autour, avec le cours et la leçon."""
import sys,re
for f in sys.argv[2:]:
    t=open(f,encoding='utf8').read()
    for m in re.finditer(sys.argv[1],t):
        av=t[:m.start()]; c=len(re.findall(r'<cours\b',av)); l=len(re.findall(r'<lecon\b',av[av.rfind('<cours'):])) 
        print(f"[{f.split('/')[-1][:14]} c{c} l{l} L{av.count(chr(10))+1}]",re.sub(r'\s+',' ',t[max(0,m.start()-150):m.end()+150]))
    
