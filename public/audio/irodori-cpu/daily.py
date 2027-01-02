import subprocess, time, json, wave, base64, statistics, sys, csv
from pathlib import Path
sentences=[
"帰りに牛乳を買ってきてくれる？",
"今日は駅前のスーパーが安いみたいだよ。",
"冷蔵庫を見たら卵も残り二つだったから、ついでに一パックお願い。",
"明日の朝は、久しぶりにフレンチトーストを作ろうと思ってるんだ。",
"この前はパンを薄く切りすぎて、焼いている途中で崩れちゃったよね。",
"今度は厚切りの食パンを使って、寝る前に卵と牛乳に浸しておくつもり。",
"そういえば、棚の奥に、旅行のお土産でもらったはちみつがまだあったよ。",
"朝になったらバターでゆっくり焼いて、はちみつをたっぷりかけよう。",
"お店が混んでいたら無理しなくていいから、気をつけて帰ってきてね。"]
cases={'short':sentences[:1],'medium':[''.join(sentences[:3])],'long':[''.join(sentences)],'split':sentences}
clock=time.perf_counter
with open('results.csv','w',newline='') as file:
 w=csv.writer(file);w.writerow(['mode','case','trial','chars','sentences','utterances','generation_s','audio_s','first_s'])
 for mode in ['fast-24k','standard']:
  args=['irodori-cpu','worker','irodori-tts-v5-mf','--threads','4']
  if mode=='fast-24k':args+=['--codec-decoder',mode]
  start=clock()
  with subprocess.Popen(args,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,encoding='utf-8') as p:
   ready=json.loads(p.stdout.readline());sr=ready['model']['sample_rate'];print('ready',mode,clock()-start)
   def speak(parts):
    buf=[];first=None;start=clock()
    for i,text in enumerate(parts):
     print(json.dumps(dict(type='synthesize',id=str(i),text=text,steps=4,voice='none',seed=5731),ensure_ascii=False),file=p.stdin,flush=True)
     for line in p.stdout:
      r=json.loads(line)
      if r['type']=='end':
       assert r.get('stop','complete')=='complete',r
       break
      if r['type']!='chunk':raise RuntimeError(r)
      if first is None:first=clock()-start
      buf.append(base64.b64decode(r['pcm']))
     else:raise EOFError
    elapsed=clock()-start
    return elapsed,b''.join(buf),first
   speak(cases['short'])
   for n in range(1,4):
    for name,parts in cases.items():
     elapsed,pcm,first=speak(parts)
     row=[mode,name,n,len(''.join(parts)),sum(s.count('。')+s.count('？') for s in parts),len(parts),round(elapsed,5),len(pcm)/(sr*2),round(first,5)]
     print(row);w.writerow(row);file.flush()
     if n==1:
      with wave.open(mode+'-'+name+'.wav','wb') as f:
       f.setparams((1,2,sr,0,'NONE','NONE'));f.writeframes(pcm)
   p.stdin.close()
