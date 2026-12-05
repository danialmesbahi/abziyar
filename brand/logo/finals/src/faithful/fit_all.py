import numpy as np, pickle, sys, time
import trace as T, arcspline as A
from multiprocessing import Pool
def fit_ring(P):
    P = np.asarray(P)
    Q, _ = A.resample(P, 1.0); th = A.turning(Q, True, 2.0); k = np.abs(np.gradient(th))
    i0 = int(np.argmax(k)); Q = np.roll(Q, -i0, 0)          # start at the sharpest point
    F = A.Fit(np.vstack([Q, Q[:1]])); best = None
    for pen in (0.25, 0.08, 0.025, 0.008):
        K, L, t0 = F.init(pen); f = F.solve(K, L, t0, iters=80); d = F.dev(f)
        if best is None or d[0] < best[1][0]: best = (f, d)
        if d[0] < 1.5: break
    return best[0], best[1], F.P
def job(args):
    n, pid, ri, P = args
    t=time.time(); f, d, Pt = fit_ring(P); print(n, pid, ri, len(f['K']), 'dev %.2f %.2f' % d, round(time.time()-t), flush=True); return (n, pid, ri, f, d, Pt)
if __name__ == '__main__':
    jobs = []; meta = {}
    for n in ('Y3', 'Y7'):
        ps, eye = T.parts(n); meta[n] = (ps, eye)
        for p in ps + [eye]:
            for ri, r in enumerate(p['rings']): jobs.append((n, p['id'], ri, r))
    t = time.time()
    with Pool(4) as pool: res = pool.map(job, jobs)
    pickle.dump(dict(meta=meta, res=res), open('fits.pkl', 'wb'))
    for n, pid, ri, f, d, Pt in res: print(n, pid, ri, len(f['K']), 'segs  dev max %.2f mean %.2f' % d)
    print('time', round(time.time() - t))
