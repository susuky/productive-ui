import sys, json, traceback
ns = {'__name__': '__review264__'}
print('REVIEW264_WORKER_READY', flush=True)
for raw in sys.stdin:
    try:
        req = json.loads(raw)
        if req.get('close'):
            print('REVIEW264_WORKER_CLOSED', flush=True)
            break
        print('REVIEW264_BEGIN ' + str(req.get('id', '')), flush=True)
        exec(req['code'], ns)
        print('REVIEW264_DONE ' + str(req.get('id', '')), flush=True)
    except BaseException:
        traceback.print_exc()
        print('REVIEW264_FAILED', flush=True)
