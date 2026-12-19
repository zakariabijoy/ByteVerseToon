import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Puppet } from "./Puppet";
import { SceneBackground, Desk, Emphasis, Location, progress } from "./Visuals";
import { Car, Clock, Cow, GroupChat, Mug, Note, PhoneFrame, RopeMan, Spectacles, type ChatLine } from "./Props";

// t = seconds in the episode, f = frame in the shot, a = frame in the episode.
type Ctx = { t: number; f: number; a: number };
const Inner = ({ from, to, push, draw }: { from: number; to: number; push: number; draw: (c: Ctx) => React.ReactNode }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden", transform: `scale(${1 + push * progress(f, 0, (to - from) * 30)})`, transformOrigin: "50% 52%" }}>
      {draw({ f, t: from + f / 30, a: Math.round(from * 30) + f })}
    </AbsoluteFill>
  );
};
const shot = (name: string, from: number, to: number, draw: (c: Ctx) => React.ReactNode, push = 0.04) => {
  const start = Math.round(from * 30);
  return (
    <Sequence key={name} name={name} from={start} durationInFrames={Math.round(to * 30) - start} premountFor={20}>
      <Inner from={start / 30} to={to} push={push} draw={draw} />
    </Sequence>
  );
};
const fr = (from: number, at: number) => Math.round((at - from) * 30);
const Dark = ({ v = 0.3 }: { v?: number }) => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%,transparent 34%,rgba(8,16,30,${v + 0.3}))` }} />
);

const blame: ChatLine[] = [
  { at: 23.0, name: "সোহেল", text: "মেসেজটা তানভীরের পিসি থেকে গেছে!" },
  { at: 24.2, name: "নাদিয়া", text: "নতুন ছেলেটা? কী করল এটা!" },
  { at: 25.5, name: "সোহেল", text: "এবার কাস্টমারকে কে বোঝাবে?" },
];
const truth = "মেসেজটা আমি পাঠিয়েছিলাম। তানভীরের কোনো ভুল ছিল না।";

export const shots = [
  shot("ফিসফিস", 0, 3.54, ({ a, t }) => (
    <>
      <SceneBackground place="office" zoom={1.12} blur={2} />
      <Puppet who="rafi" pose={0} x={-170} y={1990} w={900} absolute={a} gesture={0.3} />
      <Puppet who="sajid" pose={3} talkPose={3} talk x={340} y={1960} w={900} absolute={a} lean={-2} />
      <Dark />
      {t > 1.75 && <Emphasis from={53}>কাউকে বলিস না!</Emphasis>}
    </>
  ), 0.07),
  shot("রাফি থমকে গেল", 3.54, 5.6, ({ a }) => (
    <>
      <SceneBackground place="office" zoom={1.2} blur={3} />
      <Puppet who="rafi" pose={2} previousPose={0} changeAt={7} x={-60} y={2050} w={1180} absolute={a} gesture={0.3} />
      <Dark />
    </>
  ), 0.06),
  shot("কাচের ওপাশে তানভীর", 5.6, 10.8, ({ a, t }) => (
    <>
      <SceneBackground place="corridor" zoom={1.05} blur={1} />
      <Puppet who="tanvir" pose={0} x={60} y={1960} w={960} absolute={a} gesture={0.3} />
      <AbsoluteFill style={{ background: "linear-gradient(112deg,transparent 18%,#dff2fa40 19%,#dff2fa22 31%,transparent 32%,transparent 60%,#dff2fa30 61%,#dff2fa18 67%,transparent 68%)" }} />
      <div style={{ position: "absolute", left: 24, top: 0, bottom: 0, width: 26, background: "#253446" }} />
      <div style={{ position: "absolute", right: 24, top: 0, bottom: 0, width: 26, background: "#253446" }} />
      {t > 8.0 && t < 9.3 && <Location text="তানভীর • নতুন জুনিয়র" />}
      {t > 9.45 && <Emphasis from={fr(5.6, 9.49)}>আজই শেষ দিন</Emphasis>}
    </>
  )),
  shot("টেস্ট মেসেজ", 10.8, 15.55, ({ t, f }) => {
    const pressed = t > 12.3;
    const spread = progress(t, 12.5, 15.2) * 40;
    return (
      <>
        <AbsoluteFill style={{ background: "linear-gradient(#14304a,#0d1c30)" }} />
        {Array.from({ length: 40 }, (_, i) => {
          const lit = (i * 17) % 40 < spread;
          return (
            <div key={i} style={{ position: "absolute", left: 60 + (i % 5) * 196, top: 190 + Math.floor(i / 5) * 190, width: 94, height: 158, borderRadius: 16, border: "6px solid #43566f", background: lit ? "#ffd16c" : "#1d3147", boxShadow: lit ? "0 0 34px #ffd16c99" : "none", transform: lit ? `rotate(${Math.sin(f * 1.1 + i) * 4}deg)` : undefined }}>
              {lit && <div style={{ margin: "48px auto", width: 46, height: 34, borderRadius: 8, background: "#172b45" }} />}
            </div>
          );
        })}
        <Location text="তিন দিন আগে" />
        <div style={{ position: "absolute", left: 150, right: 150, top: 620, borderRadius: 34, background: "#f3e8d4", border: "7px solid #1b2230", padding: "36px 40px", textAlign: "center", color: "#172b45", boxShadow: "0 24px 50px #0008" }}>
          <div style={{ fontSize: 44, fontWeight: 800 }}>টেস্ট মেসেজ</div>
          <div style={{ fontSize: 35, fontWeight: 600, margin: "12px 0 24px" }}>প্রাপক: আসল কাস্টমার</div>
          <div style={{ background: pressed ? "#c8553d" : "#1f6b86", color: "#fff", borderRadius: 18, padding: 20, fontSize: 44, fontWeight: 900, transform: `scale(${pressed && t < 12.45 ? 0.94 : 1})` }}>
            {pressed ? `${Math.round(progress(t, 12.5, 15.0) * 4000).toLocaleString("bn-BD")} জনকে পাঠানো হয়েছে` : "পাঠান"}
          </div>
        </div>
      </>
    );
  }, 0.03),
  shot("গরুর মেসেজ", 15.55, 18.7, ({ t, f }) => (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%,#ffd98a,#e08a3c 75%)" }} />
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${f * 0.5}deg at 50% 42%,#fff3 0 9deg,transparent 9deg 18deg)` }} />
      <div style={{ transform: `scale(${0.85 + 0.15 * progress(f, 2, 9)})`, transformOrigin: "50% 45%", position: "absolute", inset: 0 }}>
        <PhoneFrame x={190} y={185} w={700} tilt={Math.sin(f * 1.4) * (t < 16.2 ? 1.6 : 0)}>
          <div style={{ background: "#1f4e63", color: "#fff", fontSize: 38, fontWeight: 800, padding: "34px 34px 20px" }}>নতুন মেসেজ</div>
          <div style={{ margin: 26, background: "#fff", borderRadius: 28, padding: "24px 20px", height: 800, position: "relative", textAlign: "center", color: "#172b45" }}>
            <div style={{ fontSize: 66, fontWeight: 900, color: "#c8553d" }}>অভিনন্দন!</div>
            <Cow x={125} y={150} w={350} blink={f % 40 < 4 ? 1 : 0} />
            {t > 16.75 && <div style={{ position: "absolute", left: 10, right: 10, top: 525, fontSize: 58, lineHeight: 1.3, fontWeight: 900 }}>আপনি একটি গরু জিতেছেন।</div>}
          </div>
        </PhoneFrame>
      </div>
    </>
  ), 0.02),
  shot("দড়ি হাতে তিনজন", 18.7, 22.55, ({ f }) => (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(#9fd0e6,#f6e3bd 58%)" }} />
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g stroke="#22252f" strokeWidth="7" strokeLinejoin="round">
          <rect x="90" y="250" width="900" height="900" fill="#d9c3a0" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={140 + (i % 4) * 208} y={430 + Math.floor(i / 4) * 170} width="166" height="120" fill="#6fa3ba" />
          ))}
          <rect x="360" y="800" width="360" height="350" fill="#557f94" />
          <path d="M540 800 V1150" />
          <rect x="250" y="290" width="580" height="100" rx="10" fill="#1f4e63" />
        </g>
        <text x="540" y="358" textAnchor="middle" fontSize="54" fontWeight="900" fill="#fff" fontFamily="Nirmala UI">সফটওয়্যার অফিস</text>
        <rect y="1150" width="1080" height="770" fill="#b59a7c" />
        <path d="M0 1150 H1080" stroke="#22252f" strokeWidth="7" />
        <path d="M0 1240 H1080" stroke="#947a5f" strokeWidth="5" />
      </svg>
      <RopeMan x={30} y={760} w={350} shirt="#7a9a5b" sway={Math.sin(f * 0.11)} />
      <RopeMan x={365} y={800} w={350} shirt="#c8793d" sway={Math.sin(f * 0.11 + 1.6)} cap />
      <RopeMan x={700} y={760} w={350} shirt="#5f7fa8" sway={Math.sin(f * 0.11 + 3)} />
      <Location text="পরদিন সকাল" />
    </>
  ), 0.06),
  shot("টিমের গ্রুপে দোষ", 22.55, 27.55, ({ t, a }) => (
    <>
      <SceneBackground place="office" blur={5} />
      <Dark v={0.35} />
      <Puppet who="tanvir" pose={0} x={230} y={2010} w={780} absolute={a} gesture={0.2} />
      <GroupChat t={t} lines={blame} top={185} />
    </>
  ), 0.02),
  shot("সাজিদের স্বীকার", 27.55, 32.3, ({ a }) => (
    <>
      <SceneBackground place="office" zoom={1.15} blur={2} />
      <Puppet who="rafi" pose={2} x={-250} y={2010} w={860} absolute={a} gesture={0.2} />
      <Puppet who="sajid" pose={3} talkPose={3} talk={a >= 906} x={270} y={1990} w={1000} absolute={a} lean={-1} />
      <Dark />
    </>
  )),
  shot("তিন দিন চুপ", 32.3, 33.85, ({ a }) => (
    <>
      <SceneBackground place="office" zoom={1.2} blur={3} />
      <Puppet who="rafi" pose={2} talkPose={2} talk x={-70} y={2070} w={1200} absolute={a} gesture={0.3} />
      <Dark />
    </>
  ), 0.05),
  shot("দুর্বল অজুহাত", 33.85, 36.7, ({ a }) => (
    <>
      <SceneBackground place="office" zoom={1.2} shift={120} blur={3} />
      <Puppet who="sajid" pose={3} talkPose={3} talk x={-40} y={2070} w={1160} absolute={a} lean={-2} />
      <Dark />
    </>
  ), 0.03),
  shot("টিম লিড রাফি", 36.7, 42.45, ({ a, t }) => (
    <>
      <SceneBackground place="office" zoom={1.05} />
      <Puppet who="tanvir" pose={0} x={600} y={1390} w={470} absolute={a} gesture={0.2} />
      <Desk top={1370} />
      <Puppet who="rafi" pose={3} x={-170} y={1980} w={940} absolute={a} gesture={0.3} />
      {t < 40.6 ? <Location text="রাফি • আবার টিম লিড" /> : <Location text="তানভীর • রাফির টিম" />}
    </>
  )),
  shot("পর্ব ১-এর কথা", 42.45, 47.85, ({ a, t }) => (
    <>
      <AbsoluteFill style={{ filter: "sepia(.72) brightness(.92)" }}>
        <SceneBackground place="corridor" zoom={1.08} blur={1} />
        <Puppet who="rafi" pose={1} x={-190} y={1970} w={860} absolute={a} gesture={0.5} />
        <Puppet who="sajid" pose={2} x={400} y={1970} w={860} absolute={a} gesture={0.2} />
      </AbsoluteFill>
      <AbsoluteFill style={{ boxShadow: "inset 0 0 210px 60px #f3dfb6aa" }} />
      <Location text="কিছুদিন আগে • পর্ব ১" />
      {t < 46.5 ? <Emphasis tone="cream" from={5}>রাফি: কাউকে বলিস না</Emphasis> : <Emphasis key="b" from={fr(42.45, 46.55)}>সাজিদ কথা রাখেনি</Emphasis>}
    </>
  ), 0.03),
  shot("ঘড়ি", 47.85, 49.6, ({ t }) => (
    <>
      <SceneBackground place="office" zoom={1.5} blur={6} />
      <Clock minutes={4 * 60 + 12 + Math.floor((t - 47.85) * 2) * 0.12} />
    </>
  ), 0.14),
  shot("পাঁচটার মধ্যে", 49.6, 52.3, ({ a, t }) => (
    <>
      <SceneBackground place="office" zoom={1.2} blur={3} />
      <Puppet who="rafi" pose={3} talkPose={3} talk x={-70} y={2030} w={1180} absolute={a} gesture={0.2} />
      <Dark />
      {t > 50.0 && <Emphasis from={12}>সময়: বিকেল ৫টা</Emphasis>}
    </>
  ), 0.05),
  shot("প্রতিশোধ?", 52.3, 53.75, ({ a }) => (
    <>
      <SceneBackground place="office" zoom={1.2} shift={120} blur={3} />
      <Puppet who="sajid" pose={3} talkPose={3} talk x={-40} y={2070} w={1180} absolute={a} />
      <Dark />
    </>
  ), 0.05),
  shot("তোকে জানিয়ে বলছি", 53.75, 58.1, ({ a, t }) => (
    <>
      <SceneBackground place="office" zoom={1.12} blur={2} />
      <Puppet who="sajid" pose={3} x={450} y={1960} w={820} absolute={a} gesture={0.1} />
      <Puppet who="rafi" pose={1} talkPose={1} talk x={-190} y={1980} w={960} absolute={a} gesture={0.5} />
      <Dark />
      {t > 56.5 && <Emphasis tone="cyan" from={fr(53.75, 56.55)}>জানিয়ে বলছি।</Emphasis>}
    </>
  ), 0.06),
  shot("চারটা আটান্ন", 58.1, 59.8, ({ t }) => (
    <>
      <SceneBackground place="corridor" zoom={1.4} blur={6} />
      <Clock minutes={4 * 60 + 58 + (t - 58.1) * 0.1} />
      <Dark v={0.4} />
    </>
  ), 0.16),
  shot("ম্যানেজারের দরজা", 59.8, 61.8, ({ a, f }) => (
    <>
      <SceneBackground place="manager" zoom={1.1} blur={3} />
      <div style={{ position: "absolute", inset: 0, perspective: 1800 }}>
        <div style={{ position: "absolute", left: 130, top: 150, bottom: 0, width: 820, background: "linear-gradient(90deg,#6b4028,#8a5636 45%,#6b4028)", boxSizing: "border-box", border: "10px solid #2b1c14", transform: `rotateY(${-progress(f, 22, 46) * 78}deg)`, transformOrigin: "left" }}>
          <div style={{ position: "absolute", left: 190, right: 190, top: 190, background: "#e7cf98", border: "5px solid #2b1c14", borderRadius: 8, textAlign: "center", fontSize: 56, fontWeight: 900, color: "#2b1c14", padding: 14 }}>ম্যানেজার</div>
          <div style={{ position: "absolute", right: 46, top: 820, width: 40, height: 130, borderRadius: 20, background: "#d8b565", border: "5px solid #2b1c14" }} />
        </div>
      </div>
      <div style={{ position: "absolute", inset: "0 auto 0 0", width: 130, background: "#b9b2a6", boxSizing: "border-box", borderRight: "12px solid #2b1c14" }} />
      <div style={{ position: "absolute", inset: "0 0 0 auto", width: 130, background: "#b9b2a6", boxSizing: "border-box", borderLeft: "12px solid #2b1c14" }} />
      <div style={{ position: "absolute", inset: "0 0 auto 0", height: 150, background: "#b9b2a6", borderBottom: "12px solid #2b1c14" }} />
      <Puppet who="sajid" pose={3} flip x={-160 + progress(f, 26, 60) * 190} y={1980} w={900} absolute={a} gesture={0.2} />
    </>
  )),
  shot("স্বীকারোক্তি", 61.8, 64.65, ({ a, t }) => (
    <>
      <SceneBackground place="manager" zoom={1.05} />
      <Puppet who="sajid" pose={3} talkPose={3} talk flip x={-190} y={1970} w={900} absolute={a} />
      <Puppet who="manager" pose={2} x={430} y={1980} w={880} absolute={a} gesture={0.2} />
      <Dark />
      {t > 63.75 && <Emphasis from={fr(61.8, 63.8)}>তানভীর না।</Emphasis>}
    </>
  ), 0.05),
  shot("চশমা রাখলেন", 64.65, 67.0, ({ f }) => {
    const d = progress(f, 4, 26);
    return (
      <>
        <SceneBackground place="manager" zoom={1.7} blur={8} />
        <Desk top={1000} />
        <div style={{ position: "absolute", left: 280, top: 1188, width: 520, height: 60, borderRadius: "50%", background: "#0b162666", filter: "blur(14px)", opacity: d }} />
        <Spectacles x={270} y={620 + d * 400} w={540} />
      </>
    );
  }, 0.06),
  // After the glasses come off, the manager stays a foreground silhouette.
  shot("তানভীর থাকছে", 67.0, 71.95, ({ a, t }) => (
    <>
      <SceneBackground place="manager" zoom={1.15} blur={2} />
      <Puppet who="sajid" pose={t < 70.1 ? 3 : 0} flip x={-70} y={2000} w={1020} absolute={a} gesture={0.2} />
      <div style={{ position: "absolute", inset: 0, filter: "brightness(0) opacity(.93)" }}>
        <Puppet who="manager" pose={0} x={580} y={2050} w={880} absolute={a} gesture={0.1} />
      </div>
      {t > 68.9 && t < 70.4 && <Emphasis tone="cyan" from={fr(67, 68.95)}>তানভীর থাকছে।</Emphasis>}
    </>
  )),
  shot("প্রজেক্ট হাতছাড়া", 71.95, 74.15, ({ a, f }) => (
    <>
      <SceneBackground place="manager" zoom={1.25} blur={3} />
      <Puppet who="sajid" pose={3} previousPose={0} changeAt={14} flip x={-60} y={2080} w={1180} absolute={a} gesture={0.1} />
      <div style={{ position: "absolute", inset: 0, filter: "brightness(0) opacity(.93)" }}>
        <Puppet who="manager" pose={2} x={690} y={2050} w={880} absolute={a} gesture={0.1} />
      </div>
      <Dark v={0.4} />
      {f > 16 && <Emphasis from={17}>প্রজেক্ট হাতছাড়া!</Emphasis>}
    </>
  ), 0.07),
  shot("এই শাস্তি?", 74.15, 77.5, ({ a }) => (
    <>
      <SceneBackground place="corridor" zoom={1.08} blur={1} />
      <Puppet who="maya" pose={3} x={-210} y={1980} w={840} absolute={a} gesture={0.2} />
      <Puppet who="sajid" pose={3} talkPose={1} talk={a >= 2268} x={330} y={1970} w={920} absolute={a} gesture={0.5} />
      <Dark />
    </>
  )),
  shot("তিন দিন চুপ থাকার", 77.5, 83.2, ({ a, t }) => (
    <>
      <SceneBackground place="corridor" zoom={1.2} blur={3} />
      <Puppet who="maya" pose={0} talkPose={0} talk={t > 79.3} x={-40} y={2050} w={1160} absolute={a} gesture={0.2} />
      <Dark />
      {t > 80.85 && <Emphasis from={fr(77.5, 80.9)}>{"তিন দিন\nচুপ থাকার শাস্তি"}</Emphasis>}
    </>
  ), 0.06),
  shot("আড়ালে স্যরি", 83.2, 87.1, ({ a }) => (
    <>
      <SceneBackground place="corridor" zoom={1.1} shift={60} blur={1} />
      <Puppet who="maya" pose={0} x={-240} y={1980} w={840} absolute={a} gesture={0.2} />
      <Puppet who="sajid" pose={3} talkPose={3} talk={a >= 2541} x={300} y={1980} w={960} absolute={a} lean={-2} />
      <Dark />
    </>
  )),
  shot("স্যরিটা আড়ালে কেন", 87.1, 90.2, ({ a, t }) => (
    <>
      <SceneBackground place="corridor" zoom={1.2} blur={3} />
      <Puppet who="maya" pose={1} talkPose={1} talk x={-60} y={2030} w={1080} absolute={a} gesture={0.5} />
      <Dark />
      {t > 88.8 && <Emphasis tone="cyan" from={fr(87.1, 88.85)}>স্যরিটা আড়ালে কেন?</Emphasis>}
    </>
  )),
  shot("গ্রুপেই স্বীকার", 90.2, 97.55, ({ t, a }) => {
    const sent = t > 95.9;
    return (
      <>
        <SceneBackground place="office" blur={5} />
        <Dark v={0.35} />
        <Puppet who="sajid" pose={3} x={60} y={2330} w={1000} absolute={a} gesture={0.2} />
        <GroupChat
          t={t}
          top={185}
          lines={[
            { ...blame[0], at: 0 },
            { ...blame[1], at: 0 },
            ...(sent ? [{ at: 95.9, name: "সাজিদ", text: truth, tone: "truth" as const }] : []),
          ]}
          typing={sent ? "" : truth.slice(0, Math.floor(progress(t, 92.5, 95.7) * truth.length))}
        />
      </>
    );
  }, 0.02),
  shot("তানভীর পড়ল", 97.55, 99.75, ({ a }) => (
    <>
      <SceneBackground place="office" zoom={1.15} blur={2} />
      <Puppet who="tanvir" pose={1} x={10} y={1990} w={1060} absolute={a} gesture={0.2} />
    </>
  ), 0.06),
  shot("মগটা আবার টেবিলে", 99.75, 102.85, ({ f, t }) => {
    const d = progress(f, 12, 44);
    return (
      <>
        <SceneBackground place="office" zoom={1.35} blur={5} />
        <Desk top={1060} />
        <svg viewBox="0 0 420 400" width={470} style={{ position: "absolute", left: 60, top: 760, overflow: "visible" }}>
          <g stroke="#22252f" strokeWidth="7" strokeLinejoin="round">
            <path d="M70 96 Q190 -110 320 96" fill="none" strokeWidth="30" />
            <path d="M70 96 Q190 -110 320 96" fill="none" stroke="#d3bd90" strokeWidth="17" />
            <path d="M34 92 Q200 124 370 92 L392 350 Q204 392 14 350Z" fill="#dcc79b" />
          </g>
          <path d="M290 120 L318 356 Q360 352 384 344 L364 104Z" fill="#bfa877" />
        </svg>
        <div style={{ position: "absolute", left: 590, top: 1206, width: 330, height: 50, borderRadius: "50%", background: "#0b162666", filter: "blur(12px)", opacity: d }} />
        <Mug x={570} y={520 + d * 400} w={340} />
        {t > 101.4 && <Emphasis tone="cyan" from={fr(99.75, 101.45)}>আবার টেবিলে</Emphasis>}
      </>
    );
  }, 0.05),
  shot("আগে টাকা", 102.85, 108.25, ({ a, t }) => (
    <>
      <SceneBackground place="tea" zoom={1.05} />
      <Puppet who="karim" pose={0} x={-190} y={1980} w={860} absolute={a} gesture={0.2} />
      <Puppet who="sajid" pose={1} talkPose={1} talk={t > 106.1} x={350} y={1980} w={900} absolute={a} gesture={0.4} />
      <Note x={318} y={1218} w={250} rotate={-14 + Math.sin(a * 0.06) * 2} />
      {t < 104.6 && <Location text="করিম চাচার দোকান • সন্ধ্যা" />}
    </>
  )),
  shot("নোট উল্টেপাল্টে", 108.25, 110.45, ({ f }) => (
    <>
      <SceneBackground place="tea" zoom={1.7} blur={7} />
      <Desk top={900} />
      <Note x={190} y={1010} w={700} rotate={-3} turn={Math.cos(progress(f, 8, 26) * Math.PI) * (f > 34 ? Math.cos(progress(f, 34, 52) * Math.PI) : 1)} />
    </>
  ), 0.04),
  shot("শরীর ঠিক আছে তো", 110.45, 113.5, ({ a }) => (
    <>
      <SceneBackground place="tea" zoom={1.1} blur={1} />
      <Puppet who="karim" pose={1} talkPose={1} talk x={-60} y={2000} w={1060} absolute={a} gesture={0.5} />
      <Puppet who="rafi" pose={0} flip x={640} y={1990} w={700} absolute={a} gesture={0.2} />
    </>
  )),
  shot("তানভীর ও গাড়ি", 113.5, 118.35, ({ a, t }) => {
    const go = progress(t, 116.3, 118.3);
    const ask = t > 115.7;
    return (
      <>
        <SceneBackground place="tea" zoom={1.02} />
        <Car x={-40 - go * go * 520} y={1010} w={360} wheel={-go * go * 900} />
        <Puppet who="tanvir" pose={ask ? 3 : 2} talkPose={3} talk={ask} x={90} y={1990} w={1000} absolute={a} gesture={0.3} />
      </>
    );
  }, 0.05),
  shot("শেষ হাসি", 118.35, 120.6, ({ a, f }) => (
    <>
      <SceneBackground place="tea" zoom={1.05} />
      <Puppet who="karim" pose={3} x={-190} y={1960} w={760} absolute={a} gesture={0.2} />
      <Puppet who="rafi" pose={0} x={130} y={1990} w={760} absolute={a} gesture={0.2} />
      <Puppet who="sajid" pose={2} x={480} y={1970} w={780} absolute={a} gesture={0.2} />
      <Cow body x={1080 - progress(f, 8, 26) * 560} y={1180} w={560} blink={f > 44 && f < 50 ? 1 : 0} />
    </>
  ), 0.02),
];
