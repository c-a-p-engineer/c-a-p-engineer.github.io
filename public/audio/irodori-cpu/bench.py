import subprocess as sp,time,json,wave,base64,os,statistics
texts=['つぎは、よこはまです。','まもなく横浜駅に到着します。お降りのお客様は、お忘れ物のないようにご注意ください。今日もご乗車いただき、ありがとうございました。']
for mode in ['normal','fast-24k']:
 t=time.perf_counter
 start=t()
 p=sp.Popen(['irodori-cpu','worker','irodori-tts-v5-mf','--threads','4']+([] if mode=='normal' else ['--codec-decoder',mode]),stdin=sp.PIPE,stdout=sp.PIPE,stderr=open('worker-'+mode+'.log','w'),text=True)
 ready=json.loads(p.stdout.readline());print('ready',mode,t()-start,ready.get('error'),ready.get('model',{}).get('precision'))
 sr=ready['model']['sample_rate']
 for j,i in enumerate([0,0,1,0,1,0,1]):
  data=json.dumps(dict(type='synthesize',text=texts[i],id=str(j),seed=5731,voice='none',steps=4),ensure_ascii=False)
  buf=[];first=None;start=t();print(data,file=p.stdin,flush=True)
  while True:
   r=json.loads(p.stdout.readline())
   if r['type']=='chunk':
    if first==None:first=t()-start
    buf.append(base64.b64decode(r['pcm']))
   if r['type']=='end':break
   if r['type'] in ['error','fatal']:raise ValueError(r)
  elapsed=t()-start
  sec=sum(map(len,buf))/2/sr
  print('BENCH',mode,j,i,round(elapsed,5),round(sec,4),round(sec/elapsed,2),round(first,5))
  with wave.open('cpu-'+mode+'-'+str(i)+'.wav','w') as f:
   f.setparams((1,2,sr,0,'NONE','NONE'));f.writeframes(b''.join(buf))
 p.stdin.close();p.wait()
