import pickle, numpy as np, math, sys, time
import arcspline as A
from multiprocessing import Pool
phi = (1 + 5 ** .5) / 2
STEP = int(sys.argv[1]) if len(sys.argv) > 1 else 2
U = float(sys.argv[2]) if len(sys.argv) > 2 else 99.90
def lad(r):
    n = round(math.log(r / U) / math.log(phi) * STEP); return n, U * phi ** (n / STEP)
def job(item):
    n, pid, ri, f, d, Pt = item
    F = A.Fit(np.vstack([Pt, Pt[:1]]))
    K = f['K'].copy(); N = []
    for i, k in enumerate(K):
        m, r = lad(1 / max(abs(k), 1e-5)); K[i] = math.copysign(1 / r, k if k != 0 else 1); N.append(m)
    g = F.solve(K, f['L'].copy(), f['t0'], fixK=np.ones(len(K), bool), x0=np.array([f['x0'], f['y0']]), iters=200)
    dv = F.dev(g); g['n'] = N
    return (n, pid, ri, g, dv, Pt)
if __name__ == '__main__':
    D = pickle.load(open('fits.pkl', 'rb'))
    with Pool(4) as p: res = p.map(job, D['res'])
    for (n, pid, ri, g, dv, Pt), o in zip(res, D['res']): print(n, pid, ri, 'free %.2f/%.2f -> golden %.2f/%.2f' % (o[4][0], o[4][1], dv[0], dv[1]))
    pickle.dump(dict(meta=D['meta'], res=res, U=U, STEP=STEP), open(f'snap{STEP}.pkl', 'wb'))
