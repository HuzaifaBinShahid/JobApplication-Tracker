"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Stage = "Applied" | "Awaiting reply" | "Interview" | "Offer" | "Rejected" | "Closed" | "Draft";
type View = "applications" | "outreach" | "ai";

type Application = {
  id: string;
  company: string;
  role: string;
  location: string;
  source: string;
  stage: Stage;
  appliedOn: string;
  compensation?: string;
  link?: string;
  nextAction: string;
  due?: string;
  contact?: string;
  notes: string;
  activity: { date: string; text: string }[];
};

type OutreachStatus = "Draft ready" | "Sent" | "Replied" | "Not a fit";

type Outreach = {
  id: string;
  name: string;
  company: string;
  title: string;
  region: string;
  linkedin: string;
  status: OutreachStatus;
  angle: string;
  researchNote: string;
  message: string;
  shared: string;
  // "ai-engineering" = an entry-level AI engineering post saved to email later (emails live in the private list, not here).
  track?: "ai-engineering";
};

const stages: Stage[] = ["Applied", "Awaiting reply", "Interview", "Offer", "Rejected", "Closed", "Draft"];

const seededApplications: Application[] = [
  {"id": "webairy-full-stack-developer-applied-2027-01-02", "company": "WebAiry", "role": "Full Stack Developer (MERN, n8n)", "location": "Karachi · on-site", "source": "freehire (company hiring systems) → LinkedIn post → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://freehire.me/jobs/full-stack-developer-webairy-chh2hhhb", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "2-4 years. Fit: React, Next.js, Node.js, Express, MongoDB, AI workflows, n8n. Said upfront: server management and deployment pipelines are light; willing to move to Karachi. Posts are 3-4 weeks old and one job board shows it closed, so the email asks if it is open.", "activity": [{"date": "Jan 2", "text": "Found by the daily freehire scan"}, {"date": "Jan 2", "text": "Email sent with the Full Stack CV"}]},
  {"id": "code-avenue-full-stack-developer-2027-01-02", "company": "Code Avenue", "role": "Full Stack Developer", "location": "Karachi · NASTP Silicon Valley II, on-site", "source": "freehire (company hiring systems) → LinkedIn post", "stage": "Draft", "appliedOn": "2027-01-02", "link": "https://www.linkedin.com/company/codeavenueltd/", "nextAction": "Yours to do: message their LinkedIn page and ask where to send the CV (the published address bounced)", "notes": "1-3 years, backend focus, AI tools in daily work. Fit: Node.js REST APIs, MongoDB, React, Claude Code, repocards. Gaps: more frontend than backend so far, light cloud. Ask which backend stack they use.", "activity": [{"date": "Jan 2", "text": "Found by the daily freehire scan"}, {"date": "Jan 2", "text": "Email sent with the Full Stack CV, but it bounced (address not found)"}]},
  {"id": "abh2-technologies-full-stack-web-developer-2027-01-02", "company": "ABH2 Technologies", "role": "Full Stack Web Developer", "location": "Lahore or Islamabad", "source": "freehire (company hiring systems)", "stage": "Draft", "appliedOn": "2027-01-02", "link": "https://freehire.me/jobs/full-stack-web-developer-build-secure-apps-end-to-end-abh2-technologies-inc-gdjem56q", "nextAction": "Check first: find the company's own site before you apply", "notes": "Years not stated. Fit: MongoDB, Express, Node.js, React. No website, LinkedIn post or email was found for this company; the only route is a job board.", "activity": [{"date": "Jan 2", "text": "Found by the daily freehire scan"}]},
  {"id": "threads-shivaholllic-clothing-brand-website-2027-01-02", "company": "Clothing brand (name not given)", "role": "Web Designer / Developer (freelance website)", "location": "Remote · Freelance", "source": "Threads (@shivaholllic)", "stage": "Draft", "appliedOn": "2027-01-02", "link": "https://www.threads.com/@shivaholllic/post/DhrKgUvkpyh", "nextAction": "Apply by email/link, or DM (he or Claude in a live session sends DMs; the scan never does)", "notes": "Launch in mid-January, then upkeep until June 2027. Fit: Next.js, site speed, responsive pages. Gaps: fashion design work. Red flags: very short deadline, brand not named. Agree scope and a first payment in writing.", "activity": [{"date": "Jan 2", "text": "Found by the daily Threads scan"}]},
  {"id": "3techy-react-native-developer-2027-01-02", "company": "3techy", "role": "React Native Developer", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://3techy.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Said upfront: React Native job experience started in 2026.", "activity": [{"date": "Jan 2", "text": "Email sent with the React Native CV"}]},
  {"id": "ai-storm-labs-front-end-engineer-2027-01-02", "company": "AI Storm Labs", "role": "Front-End Engineer (React / Next.js)", "location": "Islamabad", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://aistormlabs.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Said upfront: no formal WCAG AA audit yet.", "activity": [{"date": "Jan 2", "text": "Email sent with the Frontend CV"}]},
  {"id": "ambidex-software-ai-engineer-2027-01-02", "company": "Ambidex", "role": "Software & AI Engineer", "location": "Lahore · hybrid · US evening hours", "source": "Company careers form", "stage": "Draft", "appliedOn": "2027-01-02", "link": "https://jobs.ambidex.com/jobs/b40cb59f-488b-4710-82bd-52c09e1741ba/apply", "nextAction": "Yours to do: the form asks you to accept their terms", "due": "2027-01-09", "notes": "3-5+ years full stack and Python / FastAPI asked. Python only in own projects.", "activity": [{"date": "Jan 2", "text": "Form checked, not submitted"}]},
  {"id": "marifahsol-full-stack-web-developer-islamabad-on-site-2027-01-02", "company": "MarifahSol", "role": "Full Stack Web Developer (Islamabad, on-site)", "location": "Islamabad, on-site", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://marifahsol.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "epicspire-full-stack-engineer-lahore-hybrid-2027-01-02", "company": "EpicSpire", "role": "Full-Stack Engineer (Lahore, hybrid)", "location": "Lahore, hybrid", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://epicspire.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "zenkoders-full-stack-developer-mern-2027-01-02", "company": "Zenkoders", "role": "Full Stack Developer (MERN)", "location": "See the job post", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://zenkoders.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "hazelsoft-react-native-developer-lahore-2027-01-02", "company": "Hazelsoft", "role": "React Native Developer (Lahore)", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://hazelsoft.net", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "greelogix-react-native-developer-on-site-2027-01-02", "company": "GreeLogix", "role": "React Native Developer (on-site)", "location": "on-site", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://greelogix.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "tiksom-node-js-mern-stack-developer-lahore-2027-01-02", "company": "Tiksom", "role": "Node.js / MERN Stack Developer (Lahore)", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://tiksom.co.uk", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "pixelpk-mern-stack-developer-lahore-2027-01-02", "company": "PixelPK", "role": "MERN Stack Developer (Lahore)", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://pixelpk.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}, {"date": "Jan 2", "text": "Automatic reply: application received"}]},
  {"id": "devvibe-mern-stack-developer-multan-2027-01-02", "company": "DevVibe", "role": "MERN Stack Developer (Multan)", "location": "Multan", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://devvibe.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "devnatives-full-stack-mern-developer-2027-01-02", "company": "DevNatives", "role": "Full Stack MERN Developer", "location": "See the job post", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://devnatives.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "devntech-senior-frontend-engineer-2027-01-02", "company": "DevnTech", "role": "Senior Frontend Engineer", "location": "See the job post", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://devntech.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "quest-questlab-pk-full-stack-engineer-islamabad-2027-01-02", "company": "Quest (questlab.pk)", "role": "Full-Stack Engineer (Islamabad)", "location": "Islamabad", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://questlab.pk", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "wq-softwares-react-native-developer-peshawar-2027-01-02", "company": "WQ Softwares", "role": "React Native Developer (Peshawar)", "location": "Peshawar", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://wqsoftwares.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "talenthue-commercial-kitchens-client-fullstack-engineer-karachi-2027-01-02", "company": "TalentHue (commercial kitchens client)", "role": "Fullstack Engineer (Karachi)", "location": "Karachi", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://talenthue.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "lumunate-full-stack-engineer-remote-2027-01-02", "company": "Lumunate", "role": "Full Stack Engineer (Remote)", "location": "Remote", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://lumunate.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "appsgenii-senior-full-stack-engineer-react-node-lahore-2027-01-02", "company": "AppsGenii", "role": "Senior Full-Stack Engineer, React / Node (Lahore)", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://appsgenii.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "metaviz-javascript-developer-react-2027-01-02", "company": "Metaviz", "role": "JavaScript Developer (React)", "location": "See the job post", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://metaviz.pro", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "nexterse-full-stack-developer-remote-lahore-2027-01-02", "company": "Nexterse", "role": "Full-Stack Developer (Remote, Lahore)", "location": "Remote, Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://nexterse.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "eziline-mern-stack-developer-2027-01-02", "company": "Eziline", "role": "MERN Stack Developer", "location": "See the job post", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://eziline.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "onyx-interactive-full-stack-engineer-remote-2027-01-02", "company": "Onyx Interactive", "role": "Full Stack Engineer (Remote)", "location": "Remote", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://oynxinteractive.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "bitrupt-senior-react-native-developer-remote-2027-01-02", "company": "Bitrupt", "role": "Senior React Native Developer (Remote)", "location": "Remote", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://bitrupt.co", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "ranglerz-full-stack-typescript-developer-2027-01-02", "company": "Ranglerz", "role": "Full Stack TypeScript Developer", "location": "See the job post", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://ranglerz.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "logicose-web-developer-2027-01-02", "company": "Logicose", "role": "Web Developer", "location": "See the job post", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://logicose.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "linkitsoft-react-native-developer-2027-01-02", "company": "Linkitsoft", "role": "React Native Developer", "location": "See the job post", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://linkitsoft.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "techabout-frontend-full-stack-developer-dha-lahore-2027-01-02", "company": "TechAbout", "role": "Frontend / Full Stack Developer (DHA Lahore)", "location": "DHA Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://techabout.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "devfied-react-native-developer-lahore-2027-01-02", "company": "Devfied", "role": "React Native Developer (Lahore)", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://devfied.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "devox-technologies-react-native-developer-lahore-2027-01-02", "company": "Devox Technologies", "role": "React Native Developer (Lahore)", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://devoxtechnologies.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "eritheia-labs-full-stack-developer-lahore-2027-01-02", "company": "Eritheia Labs", "role": "Full Stack Developer (Lahore)", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://eritheialabs.io", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}, {"date": "Jan 2", "text": "Automatic reply: application received"}]},
  {"id": "system-heuristics-full-stack-developer-lahore-2027-01-02", "company": "System Heuristics", "role": "Full Stack Developer (Lahore)", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://systemheuristics.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "zero-lifestyle-full-stack-developer-react-native-iot-2027-01-02", "company": "Zero Lifestyle", "role": "Full-Stack Developer (React Native & IoT)", "location": "See the job post", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://zerolifestyle.co", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "moveit-full-stack-developer-2027-01-02", "company": "Moveit", "role": "Full-Stack Developer", "location": "See the job post", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://moveit.com.pk", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "ai-startup-via-zaina-qwaider-name-not-given-full-stack-developer-part-2027-01-02", "company": "AI startup via Zaina Qwaider (name not given)", "role": "Full Stack Developer (part-time, remote)", "location": "part-time, remote", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://www.linkedin.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "tamadevlabs-frontend-engineer-contract-remote-2027-01-02", "company": "TamadevLabs", "role": "Frontend Engineer (Contract, Remote)", "location": "Contract, Remote", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://tamadevlabs.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "devhive-studio-senior-full-stack-engineer-remote-karachi-2027-01-02", "company": "DevHive Studio", "role": "Senior Full-Stack Engineer (Remote / Karachi)", "location": "Remote / Karachi", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://devhivestudio.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "credminds-full-stack-engineer-python-react-ai-products-2027-01-02", "company": "Credminds", "role": "Full Stack Engineer (Python, React, AI Products)", "location": "See the job post", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://credminds.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "cogent-labs-full-stack-developer-lahore-2027-01-02", "company": "Cogent Labs", "role": "Full Stack Developer (Lahore)", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://cogentlabs.co", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "mammoth-ai-full-stack-developer-lahore-2027-01-02", "company": "Mammoth-AI", "role": "Full Stack Developer (Lahore)", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://mammoth-ai.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "novatore-solutions-senior-full-stack-engineer-2027-01-02", "company": "Novatore Solutions", "role": "Senior Full Stack Engineer", "location": "See the job post", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://novatoresols.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "cmolds-react-native-developer-lahore-2027-01-02", "company": "CMOLDS", "role": "React Native Developer (Lahore)", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://cmolds.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "attors-mern-stack-developer-gujrat-2027-01-02", "company": "Attors", "role": "MERN Stack Developer (Gujrat)", "location": "Gujrat", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://attors.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "syscov-senior-full-stack-engineer-remote-2027-01-02", "company": "Syscov", "role": "Senior Full-Stack Engineer (Remote)", "location": "Remote", "source": "Company careers form", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://syscov.com/careers/senior-full-stack-engineer", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. 4+ years asked.", "activity": [{"date": "Jan 2", "text": "Applied on their careers form with the Full Stack CV; confirmation shown"}]},
  {"id": "xiq-senior-frontend-developer-lahore-2027-01-02", "company": "xiQ", "role": "Senior Frontend Developer (Lahore)", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://xiqinc.com/careers", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "codistan-full-stack-engineer-react-node-islamabad-2027-01-02", "company": "Codistan", "role": "Full-Stack Engineer, React / Node (Islamabad)", "location": "Islamabad", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://codistan.org", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "dubaidata-frontend-developer-next-js-remote-2027-01-02", "company": "DubaiData", "role": "Frontend Developer, Next.js (Remote)", "location": "Remote", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://dubaidata.net", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "wapnexa-react-js-developer-remote-2027-01-02", "company": "Wapnexa", "role": "React.js Developer (Remote)", "location": "Remote", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://wapnexa.in", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "uae-software-house-via-shahzaib-ali-name-not-given-full-stack-develope-2027-01-02", "company": "UAE software house via Shahzaib Ali (name not given)", "role": "Full-Stack Developer, Node.js / React", "location": "See the job post", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://www.linkedin.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "devgate-ai-full-stack-developer-rawalpindi-2027-01-02", "company": "DevGate", "role": "AI Full Stack Developer (Rawalpindi)", "location": "Rawalpindi", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://devgate.ca", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "techgeni-senior-software-engineer-mern-mean-lahore-2027-01-02", "company": "TechGeni", "role": "Senior Software Engineer, MERN/MEAN (Lahore)", "location": "Lahore", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://www.techgeni.com/careers/senior-software-engineer-mern-mean/", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "techbits-systems-sr-mern-full-stack-developer-islamabad-2027-01-02", "company": "TechBits Systems", "role": "Sr. MERN Full Stack Developer (Islamabad)", "location": "Islamabad", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://techbitsit.com/careers-details-sr-mern-full-stack/", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "techemulsion-senior-full-stack-engineer-mern-peshawar-2027-01-02", "company": "TechEmulsion", "role": "Senior Full Stack Engineer, MERN (Peshawar)", "location": "Peshawar", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://www.emulsionlimited.com/careers/senior-full-stack-engineer", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "devifyio-mobile-app-developer-react-native-lahore-remote-2027-01-02", "company": "DevifyIO", "role": "Mobile App Developer, React Native (Lahore / remote)", "location": "Lahore / remote", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://www.devifyio.com/careers/mobile-app-developer", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "vinncorp-mern-stack-developer-karachi-2027-01-02", "company": "VinnCorp", "role": "MERN Stack Developer (Karachi)", "location": "Karachi", "source": "Job search → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://vinncorp.com", "nextAction": "Wait for a reply; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Part of the Jan 2 batch. Gaps for the role were stated upfront.", "activity": [{"date": "Jan 2", "text": "Email sent with the matching CV"}]},
  {"id": "dynaplx-systems-freelance-full-stack-2027-01-01", "company": "Dynaplx Systems", "role": "Freelance Full-Stack Developer (aviation fuel procurement, AI)", "location": "London, UK · remote freelance (asked for UK hours)", "source": "LinkedIn post (your screenshot) → email", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://dynaplxsystems.com", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Long shot: 300+ applicants, and they prefer aviation or defence experience with Python, Streamlit, PostgreSQL, Azure and AI. Said upfront: no aviation or defence work, no Streamlit or Azure in production, Python only in own projects. Offered the web app side.", "activity": [{"date": "Jan 1", "text": "Email sent with the Full Stack CV"}]},
  {"id": "chess-com-all-stack-engineer-2027-01-01", "company": "Chess.com", "role": "All-stack Engineer", "location": "Remote · work from anywhere · full-time", "source": "freehire (company hiring systems)", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://ats.rippling.com/chess/jobs/1631c572-2fc5-4864-9c24-77625550d12d", "nextAction": "Wait; they say no answer within 10 days means no", "notes": "Posted Dec 31. No years stated. Fit: TypeScript, React, Node.js and React Native, and daily work with Claude Code is a core requirement. Gaps: automated tests, Kafka, Kubernetes, CI/CD and telemetry. Be ready to trace one shipped feature from the app to the API and the data.", "activity": [{"date": "Jan 1", "text": "Found by the daily freehire scan"}, {"date": "Jan 2", "text": "Application received (their confirmation email)"}], "due": "2027-01-12"},
  {"id": "innovative-software-solution-mern-applied-2027-01-01", "company": "Innovative Software Solution", "role": "Full Stack Developer (MERN)", "location": "Remote (Pakistan) or Jhelum on-site", "source": "LinkedIn post → email", "stage": "Awaiting reply", "appliedOn": "2027-01-01", "link": "https://innovativesoftwaresolution.com/full-stack-developer-mern/", "nextAction": "Wait for their answer to the screening form; follow up on Jan 9 if none", "due": "2027-01-09", "notes": "Website and admin panel of MBO, a community platform. 2+ years asked. Fit: React, TypeScript, Tailwind CSS, Node.js, Express, MongoDB. Said upfront: Stripe work so far is on the front end, so webhooks and Stripe Connect are new. Asked whether the pay range is flexible.", "activity": [{"date": "Jan 1", "text": "HR replied and asked for the screening form"}, {"date": "Jan 1", "text": "Email sent with the Full Stack CV"}, {"date": "Jan 2", "text": "Screening form filled in"}]},
  {"id": "chatngift-react-native-node-applied-2027-01-01", "company": "ChatnGift", "role": "React Native / Node.js Developer", "location": "Remote · full-time · CTO in Bengaluru", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://www.linkedin.com/in/sulabh-shukla-8a675794/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Chat, shop and gifts app, live on both stores. 1-5 years asked. Fit: React Native, Node.js, Express, MongoDB, store releases. Said upfront: no Angular, Python only in own projects, no full native iOS apps. Asked whether hiring from Pakistan is fine.", "activity": [{"date": "Jan 1", "text": "Email sent with the React Native CV"}]},
  {"id": "liztek-full-stack-engineer-applied-2027-01-01", "company": "Liztek", "role": "Full Stack Engineer", "location": "Lahore · on-site · head office in Toronto", "source": "Google site:linkedin.com/jobs (past 24 h) → email", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://www.linkedin.com/jobs/view/4506598936/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "AI compliance and reporting software. Closed on LinkedIn at 33 applicants, so the application went to the general address on their site. Fit: React, TypeScript, Node.js, SQL and NoSQL, AI features, dashboards. Said upfront: limited cloud, Docker and CI/CD, new to compliance software.", "activity": [{"date": "Jan 1", "text": "Email sent with the Full Stack CV"}]},
  {"id": "intelliov-solutions-full-stack-developer-2027-01-01", "company": "Intelliov Solutions", "role": "Full Stack Developer (3 hours a day)", "location": "Remote · 8 PM – 11 PM PKT", "source": "LinkedIn post (you sent the link) → company careers form", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://intelliov.com/careers/full-stack-developer", "nextAction": "Wait for a reply; they only take applications through their careers page, so no DMs", "due": "2027-01-08", "notes": "Part-time by hours: daily remote meeting slot, 3 leaves a month. MERN, Nest/Next.js, SaaS, Claude Code. Said upfront: limited AWS, NestJS basics, and one listed requirement not met. Pay not stated, so asked for the range. They ask system design questions in the interview and prefer projects hosted on AWS, Oracle or Cloudflare.", "activity": [{"date": "Jan 1", "text": "Applied on their form with the Full Stack CV; the page confirmed it"}]},
  {"id": "techyza-full-stack-ai-applied-2027-01-01", "company": "Techyza", "role": "Full-Stack / AI Developer", "location": "Remote · Pakistan · offices in Edinburgh and Rawalpindi", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://www.linkedin.com/in/nasir-naseer/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Sent live links as they asked. Said upfront: no ERP or POS work, and WordPress and PHP are not the main stack. Asked which stack they use.", "activity": [{"date": "Jan 1", "text": "Email sent with the Full Stack CV"}]},
  {"id": "thedesigners-junior-full-stack-applied-2027-01-01", "company": "thedesigners", "role": "Junior Full-Stack Web Developer (freelance)", "location": "Remote · Freelance · studio in Bengaluru", "source": "LinkedIn post → Google form", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://www.linkedin.com/company/thedesigners-studio/posts/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "One website for a hearing-care client. Said upfront: Square and Stripe, not Razorpay; no Zoho yet. The form takes no CV.", "activity": [{"date": "Jan 1", "text": "Applied on their Google form"}]},
  {"id": "techorcoffee-full-stack-applied-2027-01-01", "company": "TechOrCoffee", "role": "Full-Stack Web Developer", "location": "Phagwara, India · asked if remote is fine", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://www.linkedin.com/company/techorcoffee/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "The stack fits (React, Next.js, TypeScript, Node.js). Asked first whether someone in Lahore can work remotely.", "activity": [{"date": "Jan 1", "text": "Email sent with the Full Stack CV"}]},
  {"id": "suborder-freelance-react-native-applied-2026-12-31", "company": "SubOrder", "role": "Freelance Developer (React Native, Supabase)", "location": "Remote · Freelance · company in Bangalore", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-31", "link": "https://www.linkedin.com/company/suborder-in/", "nextAction": "Wait for a reply; follow up on Jan 7 if none", "due": "2027-01-07", "notes": "App for photographers, live on Google Play. Fit: React Native with Expo, React, Supabase, PostgreSQL. Said upfront: Twilio, Wix Studio and India's DPDP privacy law are new. Asked whether Pakistan is fine and how they pay.", "activity": [{"date": "Dec 31", "text": "Email sent with the React Native CV"}]},
  {"id": "dev3-technologies-full-stack-developer-applied-2026-12-31", "company": "DEV3 Technologies", "role": "Full Stack Developer (freelance or full-time)", "location": "Remote · any location · company in Chandigarh", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-31", "link": "https://www.linkedin.com/company/dev3-technologies/", "nextAction": "Wait for a reply; follow up on Jan 7 if none", "due": "2027-01-07", "notes": "At least 1 year asked. Fit: React/Next.js with Node.js, MongoDB, REST APIs. Said upfront: no PHP/Laravel, PostgreSQL rather than MySQL. Asked for freelance work per project first.", "activity": [{"date": "Dec 31", "text": "Email sent with the full stack CV"}]},
  {"id": "luudo-full-stack-typescript-automation-2026-12-31", "company": "Luudo LLC", "role": "Full-Stack Software Engineer (TypeScript, React, Automation)", "location": "Remote · worldwide · 20 hours a week", "source": "freehire (company hiring systems)", "stage": "Draft", "appliedOn": "2026-12-31", "link": "https://torre.ai/post/jw0KR5qW-luudo-llc-full-stack-software-engineer-typescript-react-automation", "nextAction": "Apply on Torre (they accept applications only there; it needs an account)", "notes": "One-month paid trial, some overlap with US Eastern hours. Fit: React, Next.js, TypeScript, Node.js, SQL, webhooks, n8n. Gaps: WordPress upkeep, hosting and DNS, CRM integrations. They ask for one project link with a tradeoff, one production bug you fixed, your rate and your start date.", "activity": [{"date": "Dec 31", "text": "Found by the daily freehire scan"}]},
  {"id": "qsource-frontend-engineer-2026-12-31", "company": "QSource", "role": "Software Development Engineer (Frontend)", "location": "Remote · 1-year contract · check location", "source": "Company careers page (found through LinkedIn)", "stage": "Draft", "appliedOn": "2026-12-31", "link": "https://q-source.odoo.com/jobs/apply/5092", "nextAction": "Yours to do: the form asks you to sign a truth declaration yourself", "notes": "2-3 years, 3-4 hours of overlap with the client's team. Fit: React, TypeScript, REST APIs, AI chat screens, AI coding tools. Gaps: accessibility rules (WCAG, Section 508), tests, cloud and CI/CD. The LinkedIn post says remote, the page also shows the word onsite.", "activity": [{"date": "Dec 31", "text": "Found by the daily scan"}, {"date": "Jan 1", "text": "Checked the form: it needs a personal declaration"}]},
  {"id": "isysware-full-stack-developer-2026-12-31", "company": "iSysware", "role": "Full Stack Developer", "location": "Karachi · PECHS, on-site", "source": "LinkedIn post", "stage": "Draft", "appliedOn": "2026-12-31", "link": "https://www.linkedin.com/company/isysware/", "nextAction": "Send the CV on WhatsApp (number in the private list)", "notes": "Years not stated. Fit: React, TypeScript, Node.js, Express, PostgreSQL; React Native and AI tools are a plus. Gaps: Prisma, Electron, ERP or POS software. Their website is not live, so ask about the team and the pay first.", "activity": [{"date": "Dec 31", "text": "Found by the daily scan"}]},
  {"id": "mytech-react-native-developer-applied-2026-12-30", "company": "MyTech Solutions", "role": "React Native Developer", "location": "Remote · Pakistan", "source": "Company careers form", "link": "https://mytechrcm.com/showCareerDetail.html?id=18", "notes": "Closest match of their roles: 2+ years, 2 positions, deadline Jan 16. Said upfront: Redux Toolkit mainly on the web, production React Native since March 2026.", "activity": [{"date": "Dec 30", "text": "Form submitted with the React Native CV"}], "stage": "Applied", "appliedOn": "2026-12-30", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "due": "2027-01-06"},
  {"id": "cavryx-junior-full-stack-applied-2026-12-30", "company": "Cavryx Technologies", "role": "Junior Full Stack Developer", "location": "Remote · Pakistan", "source": "Company careers form", "link": "https://cavryx.co.uk/careers/junior-full-stack-developer", "notes": "Junior role at a new, small London company. Asked about a mid-level role and the pay range. Next step is a live session: explain repocards line by line and fix a bug without AI.", "activity": [{"date": "Dec 30", "text": "Form submitted with the full stack CV"}], "stage": "Applied", "appliedOn": "2026-12-30", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "due": "2027-01-06"},
  {"id": "innovage-io-senior-software-engineer-applied-2026-12-30", "company": "Innovage.io", "role": "Senior Software Engineer (Node.js / React)", "location": "Lahore · starts remote", "source": "LinkedIn job → company careers page email", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://www.linkedin.com/jobs/view/4505013152/", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "due": "2027-01-06", "notes": "Strong fit: 2+ years of Node.js and React, Canadian clients. Said upfront: no SOAP APIs or BullMQ, little Linux server work.", "activity": [{"date": "Dec 30", "text": "Email sent with the full stack CV"}]},
  {"id": "iks-logics-mid-level-full-stack-developer-applied-2026-12-30", "company": "IKS Logics", "role": "Mid-Level Full-Stack Developer (MERN + AI)", "location": "Lahore · Model Town Link Road · on-site", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://www.linkedin.com/in/mahnoor-shahid-062249389/", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "due": "2027-01-06", "notes": "Strong fit: MERN plus daily AI coding tools, 2+ years. Said upfront: Docker and CI/CD are light.", "activity": [{"date": "Dec 30", "text": "Email sent with the full stack CV"}]},
  {"id": "trot-tk-mid-level-full-stack-engineer-applied-2026-12-30", "company": "Trot Tk", "role": "Mid Level Full Stack Engineer (React, Next.js, Node)", "location": "Lahore · on-site", "source": "LinkedIn job → general company email", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://www.linkedin.com/jobs/view/4505092628/", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "due": "2027-01-06", "notes": "Full stack match. Sent to the general inbox for the founder, so a LinkedIn message is the backup. Said upfront: less CI/CD, tests and cloud.", "activity": [{"date": "Dec 30", "text": "Email sent with the full stack CV"}]},
  {"id": "hubble42-associate-software-engineer-applied-2026-12-30", "company": "Hubble42", "role": "Associate Software Engineer", "location": "Lahore · Johar Town, on-site", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://www.linkedin.com/company/nokri-community/", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "due": "2027-01-06", "notes": "Junior role (6 months to 1 year). Asked about a mid-level seat and the pay range.", "activity": [{"date": "Dec 30", "text": "Email sent with the full stack CV"}]},
  {"id": "techkoders-software-developer-applied-2026-12-30", "company": "TechKoders", "role": "Software Developer (IT / AI)", "location": "Lahore · Johar Town", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://techkoders.com/contact.html", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "due": "2027-01-06", "notes": "3+ years. No stack in the post, so asked for it.", "activity": [{"date": "Dec 30", "text": "Email sent with the full stack CV"}]},
  {"id": "ashlar-ai-native-full-stack-engineer-applied-2026-12-30", "company": "ASHLAR", "role": "AI-Native Full Stack Engineer", "location": "Lahore · on-site", "source": "LinkedIn post → general company email", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://www.linkedin.com/jobs/view/4505077228/", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "due": "2027-01-06", "notes": "A stretch: they want strong Python. Fit: React, React Native and Claude Code every day. Asked whether 1-2 or 5 years is right.", "activity": [{"date": "Dec 30", "text": "Email sent with the full stack CV"}]},
  {"id": "danvora-software-engineer-applied-2026-12-30", "company": "Danvora", "role": "Software Engineer (AI-assisted development)", "location": "Remote · Pakistan · 7 PM-4 AM", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://www.linkedin.com/company/danvora/", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "due": "2027-01-06", "notes": "1-2 years, night shift, coding test next. Said upfront: little AWS, Python only in a personal project. Asked for the pay range.", "activity": [{"date": "Dec 30", "text": "Email sent with the full stack CV"}]},
  {"id": "sprout-inc-full-stack-developer-2026-12-30", "company": "Sprout Inc.", "role": "Full Stack Developer", "location": "Remote · Pakistan", "source": "freehire (company hiring systems)", "stage": "Draft", "appliedOn": "2026-12-30", "link": "https://freehire.me/jobs/full-stack-developer-sprout-inc-emqsnjmt", "nextAction": "Find their own site first, then apply", "notes": "3+ years. Fit: React, Next.js, TypeScript, Node.js, PostgreSQL, MongoDB; LLM APIs and React Native are a plus. Gaps: Python/FastAPI, Docker, CI/CD. The Apply button goes through a job board; the company's own advert was not found.", "activity": [{"date": "Dec 30", "text": "Found by the daily freehire scan"}]},
  {"id": "hr-ways-uk-property-jr-full-stack-2026-12-30", "company": "HR Ways (recruiter, UK property client)", "role": "Jr Full-Stack Engineer (Next.js, Azure, AI)", "location": "Karachi · on-site", "source": "freehire (company hiring systems)", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://freehire.me/jobs/junior-full-stack-engineer-next-js-app-router-prisma-azure-rag-claude-code-mcp-1-2-years-hr-ways-uk-client-karachi-hr-ways-uk-real-estate-tech-client-tptcvnwc", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "notes": "1-2 years, possible move to Dubai. Fit: Next.js, PostgreSQL, LLM APIs, Claude Code. Gaps: Azure, Prisma, vector databases/RAG, MCP servers.", "activity": [{"date": "Dec 30", "text": "Found by the daily freehire scan"}, {"date": "Jan 1", "text": "Email sent with the Full Stack CV"}], "due": "2027-01-08"},
  {"id": "10pearls-react-consultant-karachi-2026-12-30", "company": "10Pearls", "role": "Software Consultant, React (morning shift)", "location": "Karachi · on-site", "source": "freehire (company hiring systems)", "stage": "Closed", "appliedOn": "2026-12-30", "link": "https://freehire.me/jobs/software-consultant-react-morning-shift-10pearls-h73jedbr", "nextAction": "None: Listing closed on Jan 1", "notes": "2-4 years, banking client. Fit: React, REST APIs, state management; TypeScript and Next.js are a plus. Gap: front-end tests. A different 10Pearls role was applied for on Dec 23.", "activity": [{"date": "Dec 30", "text": "Found by the daily freehire scan"}, {"date": "Jan 2", "text": "Listing closed on Jan 1"}]},
  {"id": "dream-weavers-full-stack-developer-2026-12-30", "company": "Dream Weavers", "role": "Full Stack Developer", "location": "Multan", "source": "Threads (@dreamweaversllc)", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://www.threads.com/@dreamweaversllc/post/DhhwZO6DVNN", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "notes": "Web, mobile and AI work for clients. Asked about the stack, the pay and remote work before going further.", "activity": [{"date": "Dec 30", "text": "Email sent with the full stack CV"}, {"date": "Dec 30", "text": "Found by the daily Threads scan"}], "due": "2027-01-06"},
  {"id": "team-zealancy-full-stack-developer-2026-12-29", "company": "Team Zealancy", "role": "Full Stack Developer", "location": "Karachi · in-house, 12 PM-9 PM", "source": "Google site:linkedin.com/jobs (past 24 h)", "stage": "Applied", "appliedOn": "2026-12-31", "link": "https://www.linkedin.com/jobs/view/4504789531/", "nextAction": "Wait for a reply; follow up on Jan 7 if none", "notes": "2-3 years. LinkedIn closed the job at 31 applicants, but the advert gives a CV address. Fit: MERN, React Native, n8n, APIs and webhooks. Said upfront: Linux servers, Docker and CI/CD are light, and not a UI designer. Offered to move to Karachi. No pay given.", "activity": [{"date": "Dec 31", "text": "Email sent with the full stack CV"}, {"date": "Dec 29", "text": "Found by the daily Google scan"}], "due": "2027-01-07"},
  {"id": "yestonite-frontend-developer-2026-12-29", "company": "YesTonite", "role": "Frontend Developer", "location": "Remote · any country they can work with · Freelance", "source": "Company careers page (found through LinkedIn)", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://yestonite.com/jobs/frontend-developer", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "London dating app, launched October 2026. Paid per project. Asks 3+ years of React and TypeScript, Next.js in production, live links. Fit: a full match; lead with Lighthouse 82 to 100. They also want one page or app you are proud of. Agree the first project's price in writing. Said upfront: no site with as many as 44 languages yet.", "activity": [{"date": "Dec 29", "text": "Found by the daily scan"}, {"date": "Jan 1", "text": "Applied on their form with the Frontend CV"}]},
  {"id": "yestonite-mobile-app-developer-2026-12-29", "company": "YesTonite", "role": "Mobile App Developer (React Native, Expo)", "location": "Remote · any country they can work with · Freelance", "source": "Company careers page (found through LinkedIn)", "stage": "Draft", "appliedOn": "2026-12-29", "link": "https://yestonite.com/jobs/mobile-app-developer", "nextAction": "Apply for their Frontend role first and mention the two App Store apps", "due": "2027-02-28", "notes": "Next big step is their iPhone release. Fit: React Native, Expo, TypeScript, two apps in both stores. Gap: asks 3+ years of mobile development; production React Native started in March 2026.", "activity": [{"date": "Dec 29", "text": "Found by the daily scan"}]},
  {"id": "systems-limited-react-react-native-2026-12-29", "company": "Systems Limited", "role": "React & React Native Developer", "location": "Punjab, Pakistan", "source": "freehire (company hiring systems)", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://www.linkedin.com/jobs/view/4506689483/", "nextAction": "Message the poster (Numaira Rauf) on LinkedIn", "notes": "Already over 200 applicants. Years not stated. Fit: React, React Native, Expo, TypeScript, Next.js, app store releases. Gaps: Detox and Jest tests, Fastlane, design tokens, accessibility rules.", "activity": [{"date": "Dec 29", "text": "Found by the daily scan"}, {"date": "Jan 2", "text": "Applied on LinkedIn (confirmation email)"}], "due": "2027-01-09"},
  {"id": "move-inn2stay-full-stack-ai-2026-12-29", "company": "Move-inn2stay Management UG", "role": "Full Stack Developer, AI and property management", "location": "Remote · Pakistan · Contract", "source": "freehire (company hiring systems)", "stage": "Draft", "appliedOn": "2026-12-29", "link": "https://freehire.me/jobs/full-stack-developer-for-ai-and-property-management-move-inn2stay-management-ug-sfuyyhbb", "nextAction": "Find the company's own advert before applying", "notes": "German company. 3 years or a strong portfolio, morning shift. Fit: TypeScript, React, Node.js, SQL, AI API work. Gap: tests and documentation. Check: the Apply button goes through two job boards and the original advert was not found.", "activity": [{"date": "Dec 29", "text": "Found by the daily scan"}]},
  {"id": "corporate-stays-pms-integration-2026-12-29", "company": "Corporate Stays (Vladimir Suàrez)", "role": "Freelance PMS API integration (Guesty, Hostaway, Hostfully)", "location": "Remote · Freelance", "source": "Threads (@vlad2suarez)", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://www.threads.com/@vlad2suarez/post/DhgbJkNGHgy", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "notes": "Founder, 2,544 followers, post about 7 h old with 19 replies. Email in the private list. Fit: REST API integration in Node.js, booking flows at Hopn. Gaps: no work with these rental systems; he asks for a company. Offer one system first as a small paid step. Offered to connect one system first.", "activity": [{"date": "Dec 29", "text": "Found by the daily scan"}, {"date": "Jan 1", "text": "Email sent with the Full Stack CV"}], "due": "2027-01-08"},
  {"id": "heptacodes-associate-software-engineer-2026-12-29", "company": "Heptacodes", "role": "Associate Software Engineer", "location": "Islamabad · on-site", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-29", "link": "https://www.linkedin.com/posts/hiring-softwareengineer-islamabadjobs-share-7543305096474988544-rC9Q/", "nextAction": "Wait for a reply; follow up on Jan 5 if none", "due": "2027-01-05", "notes": "Junior role: 6-12 months, fresh graduates welcome. Said upfront that I have more experience and asked about a mid-level opening. They wanted one thing I built: sent the Hopn app.", "activity": [{"date": "Dec 29", "text": "Email sent with the full stack CV"}]},
  {"id": "scispot-full-stack-developer-2026-12-28", "company": "Scispot", "role": "Full Stack Developer", "location": "Remote · anywhere", "source": "Company careers page", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://www.scispot.com/jobs/full-stack-developer", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "notes": "A stretch. Fit: React, Next.js, Node.js, MongoDB. Said upfront: no AWS Lambda, Elasticsearch, RabbitMQ or Java. Offered front-end or product work instead.", "activity": [{"date": "Dec 30", "text": "Email sent with the full stack CV"}, {"date": "Dec 28", "text": "Found by the daily scan"}], "due": "2027-01-06"},
  {"id": "shorynow-ai-full-stack-engineer-2026-12-28", "company": "ShoryNow HCM", "role": "AI Full Stack Engineer", "location": "Pakistan · on-site (office in Islamabad)", "source": "Google site:linkedin.com/jobs (past 24 h)", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://www.linkedin.com/jobs/view/4504743525/", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "notes": "HR software for Pakistan and the UAE. Fit: web, mobile and AI features. Sent to the general inbox for the job poster. Said upfront: no biometric devices, light Docker and CI/CD.", "activity": [{"date": "Dec 30", "text": "Email sent with the full stack CV"}, {"date": "Dec 28", "text": "Found by the daily Google scan"}], "due": "2027-01-06"},
  {"id": "edumaster-ai-full-stack-developer-2026-12-28", "company": "EduMaster AI", "role": "Full Stack Developer (AI & SaaS)", "location": "Gujranwala · remote or hybrid · part-time", "source": "Google site:linkedin.com/jobs (past 24 h)", "stage": "Closed", "appliedOn": "2026-12-28", "link": "https://www.linkedin.com/jobs/view/4504728210/", "nextAction": "None: LinkedIn: no longer accepting applications", "notes": "2-3 years. Fit: React, Next.js, TypeScript, Node.js, MongoDB/Supabase, LLM APIs, n8n. Gaps: subscription billing, Docker. Very small company, part-time only: agree the pay first. Apply on LinkedIn with live links, expected pay and weekly hours.", "activity": [{"date": "Dec 28", "text": "Found by the daily Google scan"}, {"date": "Jan 2", "text": "LinkedIn: no longer accepting applications"}]},
  {"id": "osinthive-full-stack-engineer-2026-12-28", "company": "OSINTHIVE", "role": "Full Stack Engineer", "location": "Remote · Pakistan", "source": "Google site:linkedin.com/jobs (past 24 h)", "stage": "Closed", "appliedOn": "2026-12-28", "link": "https://www.linkedin.com/jobs/view/4504746575/", "nextAction": "None: LinkedIn: no longer accepting applications", "notes": "Fit: TypeScript, React, Node.js, REST APIs. Gap: CI/CD. Check first: brand-new company page, and the product looks people up from public data. Apply on LinkedIn.", "activity": [{"date": "Dec 28", "text": "Found by the daily Google scan"}, {"date": "Jan 2", "text": "LinkedIn: no longer accepting applications"}]},
  {"id": "eccensible-web-developer-2026-12-28", "company": "Eccensible Solutions", "role": "Web Developer", "location": "Lahore · on-site", "source": "Google site:linkedin.com/jobs (past 24 h)", "stage": "Closed", "appliedOn": "2026-12-28", "link": "https://www.linkedin.com/jobs/view/4504736392/", "nextAction": "None: LinkedIn: no longer accepting applications", "notes": "Front end plus APIs; stack and years not stated. No website or company page found, so ask for the stack and pay. Apply on LinkedIn.", "activity": [{"date": "Dec 28", "text": "Found by the daily Google scan"}, {"date": "Jan 2", "text": "LinkedIn: no longer accepting applications"}]},
  {"id": "arqivo-frontend-developer-2026-12-28", "company": "Arqivo Technologies", "role": "Frontend Developer", "location": "Okara · on-site", "source": "Google site:linkedin.com/jobs (past 24 h) → email", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://www.linkedin.com/jobs/view/4504749258/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Closed on LinkedIn at 30 applicants, so the application went to the address on their own site. Fit: React, Next.js, TypeScript and Tailwind, dashboards and admin screens. Said upfront: little automated testing, no Laravel. Willing to move to Okara; asked for the salary range.", "activity": [{"date": "Dec 28", "text": "Found by the daily Google scan"}, {"date": "Jan 1", "text": "Email sent with the Frontend CV"}]},
  {"id": "hivex-react-native-developer-2026-12-26", "company": "Hivex", "role": "React Native Developer", "location": "Remote", "source": "Himalayas", "stage": "Applied", "appliedOn": "2026-12-26", "link": "https://himalayas.app/companies/hivex/jobs/react-native-developer-5428119961", "nextAction": "Wait for a reply; follow up on Jan 2 if none", "due": "2027-01-02", "notes": "Needed a Himalayas sign-in, so submitted by hand.", "activity": [{"date": "Dec 26", "text": "Application submitted"}]},
  {"id": "ips-pakistan-software-developer-2026-12-26", "company": "IPS Pakistan (Information Process Solutions)", "role": "Software Developer JP-3 (Full Stack, Frontend Focused)", "location": "Lahore", "source": "Company job portal", "stage": "Applied", "appliedOn": "2026-12-26", "link": "https://ips.flowhcm.com/#/jobopenings", "nextAction": "Wait for a reply; follow up on Jan 2 if none", "due": "2027-01-02", "notes": "3-5 years. The portal calls it only Software Developer, so the cover letter names the Frontend Focused role. Portal closes Feb 1.", "activity": [{"date": "Dec 26", "text": "Form submitted with three jobs, a cover letter and the Full Stack CV"}]},
  {"id": "avora-digital-freelance-developer-application-2026-12-26", "company": "Avora Digital", "role": "Freelance front-end / full-stack developer", "location": "Remote · per project", "source": "LinkedIn post → WhatsApp", "stage": "Applied", "appliedOn": "2026-12-26", "link": "https://avoradigital.online/work-with-us", "nextAction": "Wait for a reply; they may send a short paid test task", "due": "2027-01-02", "notes": "Contract work, not a job. Their page promises a written fee first: half on the client's advance, the rest on approval. Said upfront: no Shopify Liquid.", "activity": [{"date": "Dec 26", "text": "Sent the DEV message with live links on WhatsApp"}]},
  {"id": "buggcy-mobile-engineer-2026-12-25", "company": "Buggcy", "role": "Mobile Engineer (React Native)", "location": "Lahore · Hybrid", "source": "Company careers page → email", "stage": "Applied", "appliedOn": "2026-12-25", "link": "https://www.buggcy.com/careers/mobile-engineer", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Strong fit: React Native, iOS/Android, driver apps with live updates. Their page promises a first answer within 48 hours. Said upfront: React Native in production since March 2026, limited automated testing. Also offered React/Next.js work.", "activity": [{"date": "Dec 25", "text": "Emailed with the React Native CV and work samples"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "codeitdevs-web-application-developer-2026-12-25", "company": "CodeItDevs", "role": "Web Application Developer / AI Web Application Developer", "location": "Remote · Pakistan · long term", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-25", "link": "https://www.linkedin.com/company/codeitdevs/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "MERN stack fits. Wrote to them in October for a frontend role, no reply. Asked for the job description and pay. Said upfront: no RAG or Python in production.", "activity": [{"date": "Dec 25", "text": "Emailed with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "mytech-full-stack-mern-developer-2026-12-25", "company": "MyTech Solutions", "role": "Full Stack MERN Developer", "location": "Remote (Pakistan)", "source": "Company careers page → email", "stage": "Applied", "appliedOn": "2026-12-25", "link": "https://mytechrcm.com/showCareerDetail.html?id=14", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Best fit of their openings: 2+ years, 2 positions, deadline 14 Jan. Added in the same email thread as the Dec 24 application.", "activity": [{"date": "Dec 25", "text": "Asked to be considered for this role too, with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "mayban-technology-full-stack-2026-12-25", "company": "Mayban Technology", "role": "Full Stack Developer", "location": "Islamabad", "source": "LinkedIn post → email", "stage": "Rejected", "appliedOn": "2026-12-25", "link": "https://www.linkedin.com/search/results/content/?keywords=Mayban%20Technology", "nextAction": "Closed: they keep the CV on file", "notes": "Websites, mobile apps and AI software; posted minutes before the email went out.", "activity": [{"date": "Dec 28", "text": "Rejection received"}, {"date": "Dec 25", "text": "Emailed with the Full Stack CV"}]},
  {"id": "biafo-tech-web-application-developer-2026-12-25", "company": "Biafo Tech", "role": "Web Application Developer", "location": "Lahore (on-site)", "source": "Indeed alert → company careers page → email", "stage": "Applied", "appliedOn": "2026-12-25", "link": "https://biafotech.com/careers", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "3-5 years. Sent to their general inbox, so the careers page or Indeed is the backup. Asked for the stack and pay. Said upfront: no SAP or .NET.", "activity": [{"date": "Dec 25", "text": "Emailed with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "hirely-international-developer-advocate-2026-12-25", "company": "Hirely International", "role": "Developer Advocate", "location": "Pakistan", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-25", "link": "https://www.linkedin.com/search/results/content/?keywords=Hirely%20International%20Developer%20Advocate", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "2+ years, JavaScript/TypeScript, Next.js and LLM tools. repocards is the best proof. Said upfront: no developer relations role, webinars or hackathons so far.", "activity": [{"date": "Dec 25", "text": "Emailed with the Full Stack CV and work samples"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "nevkasystems-react-open-application-2026-12-25", "company": "NevkaSystems", "role": "React / React Native engineer (open application)", "location": "Remote", "source": "Company careers page → email", "stage": "Applied", "appliedOn": "2026-12-25", "link": "https://nevkasystems.com", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "No matching role listed: their open ones are senior or backend fintech. Asked whether they need web and mobile people.", "activity": [{"date": "Dec 25", "text": "Emailed with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "dekode-global-full-stack-engineer-2026-12-25", "company": "DEKODE GLOBAL", "role": "Full Stack Software Engineer", "location": "Remote", "source": "LinkedIn post (17 Nov) → email", "stage": "Applied", "appliedOn": "2026-12-25", "link": "https://www.linkedin.com/company/dekodeglobal/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "3-5 years. The post is 5 weeks old, so it may be filled. Said upfront: limited testing, CI/CD and cloud work, no .NET.", "activity": [{"date": "Dec 25", "text": "Emailed with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "8folk-full-stack-developer-2026-12-25", "company": "8Folk", "role": "Full Stack Developer", "location": "Karachi (on-site)", "source": "LinkedIn post (16 Nov) → email", "stage": "Applied", "appliedOn": "2026-12-25", "link": "https://www.linkedin.com/company/8folk/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "1-3 years. The post is 5 weeks old, so it may be filled. Willing to move; asked about hybrid and pay.", "activity": [{"date": "Dec 25", "text": "Emailed with the Full Stack CV and work samples"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "guardara-ai-founding-product-engineer-2026-12-25", "company": "Guardara AI", "role": "Founding Product Engineer", "location": "Remote", "source": "LinkedIn post (17 Nov) → email", "stage": "Applied", "appliedOn": "2026-12-25", "link": "https://www.guardara.ai/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "A stretch: hands-on AWS/Azure is a must-have. Said so, and led with the product side.", "activity": [{"date": "Dec 25", "text": "Emailed with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "sbs-full-stack-developer-2026-12-25", "company": "SBS (sbsol.net)", "role": "Junior Full Stack Developer (or mid-level)", "location": "Islamabad", "source": "LinkedIn post (14 Nov) → email", "stage": "Applied", "appliedOn": "2026-12-25", "link": "https://www.linkedin.com/company/sbsdistribution/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "1-2 years, so the pay may be low. Asked about a mid-level opening. Said upfront: MongoDB and PostgreSQL, not MySQL.", "activity": [{"date": "Dec 25", "text": "Emailed with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "taskade-front-end-engineer-2026-12-25", "company": "Taskade", "role": "Front-end Engineer", "location": "Remote (also San Francisco, Singapore)", "source": "Hacker News, Who is hiring (Dec 2026) → email", "stage": "Applied", "appliedOn": "2026-12-25", "link": "https://www.taskade.com/jobs/front-end-engineer", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Strong fit: React, TypeScript, Next.js, AI interfaces, WebSockets. Said upfront: no rich text editor work, limited GraphQL. A Full Stack role is open too.", "activity": [{"date": "Dec 25", "text": "Emailed with the Frontend CV and work samples"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "serendy-mobile-engineer-2026-12-25", "company": "Serendy", "role": "Senior Mobile Engineer (React Native / Expo)", "location": "Remote · Part-time from January 2027", "source": "Hacker News, Who is hiring (Dec 2026) → email", "stage": "Applied", "appliedOn": "2026-12-25", "link": "https://news.ycombinator.com/item?id=50807781", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Close fit: React Native, Supabase, reviewing Claude Code work. Their date was 22 Dec (said so). They ask for a senior; the email says 3.5 years.", "activity": [{"date": "Dec 25", "text": "Emailed with the React Native CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "https-solutions-full-stack-web-developer-2026-12-24", "company": "HTTPS Solutions", "role": "Full-Stack Web Developer", "location": "Remote", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://www.linkedin.com/company/httpssolutions/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "3-5 years. Sent 5 live sites, the work sample PDF and USD 1,500/month. Said upfront: no Three.js, WordPress or Shopify in production; limited AWS/Docker.", "activity": [{"date": "Dec 24", "text": "Emailed with the Full Stack CV and work samples"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "sahajmobile-full-stack-typescript-engineer-2026-12-24", "company": "SahajMobile BD", "role": "Backend-Focused Full-Stack TypeScript Engineer", "location": "Remote · Part-time, 10 hours a week", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://www.linkedin.com/company/sahajmobile/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "A stretch: they want backend first. Gave the Upwork rate of USD 25/hour, open to discussion. NestJS only in practice projects.", "activity": [{"date": "Dec 24", "text": "Emailed with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "ai-sound-lab-full-stack-product-engineer-2026-12-24", "company": "AI Sound Lab", "role": "Full Stack Product Engineering Lead (TypeScript, Next.js)", "location": "Remote · Contract", "source": "Hacker News, Who is hiring (Dec 2026)", "stage": "Draft", "appliedOn": "2026-12-24", "link": "https://news.ycombinator.com/item?id=50785111", "nextAction": "Fill in the two marked parts of the Gmail draft, then send", "due": "2026-12-26", "notes": "USD 3,000/month. Asks 5+ years (you have 3.5). Needs your own words on a product you love and any music background.", "activity": [{"date": "Dec 24", "text": "Gmail draft saved with the Full Stack CV"}]},
  {"id": "techtimize-mern-stack-ai-engineer-2026-12-24", "company": "Techtimize", "role": "MERN Stack + AI Engineer", "location": "Lahore", "source": "LinkedIn post (Nokri Community) → email", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://www.linkedin.com/company/nokri-community/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Said upfront: Node.js not Python/FastAPI, no production RAG, limited AWS/Docker.", "activity": [{"date": "Dec 24", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "hirexae-senior-full-stack-software-engineer-2026-12-24", "company": "Hirexae (recruiter, client not named)", "role": "Senior Full-Stack Software Engineer", "location": "Remote (Pakistan only)", "source": "LinkedIn post (Moeed Akram) → email", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://www.linkedin.com/in/moeed-akram-1368a7199/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Said upfront: limited AWS, Docker, CI/CD, GraphQL. Asked who the client is and the pay.", "activity": [{"date": "Dec 24", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "flux-creative-technologies-developer-who-uses-ai-in-the-workflow-2026-12-24", "company": "Flux Creative Technologies", "role": "Developer who uses AI in the workflow", "location": "Lagos, Nigeria · asked about remote", "source": "Threads post → email", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://www.threads.com/@fluxcreativetechnologies/post/DhUovOyIOjw", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Weak lead: very small company, hiring for next year. Sent 3 projects and how you use AI; asked about remote and pay.", "activity": [{"date": "Dec 24", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "hugobank-software-engineer-mobile-2026-12-24", "company": "HugoBank", "role": "Software Engineer - Mobile (React Native)", "location": "Karachi (on-site)", "source": "LinkedIn Easy Apply", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://www.linkedin.com/jobs/view/4500273069/", "nextAction": "Wait for a reply; follow up on Dec 31 if none", "due": "2026-12-31", "notes": "Asks 2+ years of production React Native; the letter says yours started in March 2026. Expected PKR 250,000. Confirmation email received.", "activity": [{"date": "Dec 24", "text": "Applied with LinkedIn Easy Apply"}]},
  {"id": "visionerds-associate-software-engineer-mobile-developer-2026-12-24", "company": "Visionerds", "role": "Associate Software Engineer - Mobile Developer (React Native)", "location": "Lahore (Johar Town, on-site)", "source": "LinkedIn post (Pakistan IT Jobs) → email", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://www.linkedin.com/company/pakistantechjob/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Asks about 1 year, so the pay may be low. Asked for the range and about a more senior role.", "activity": [{"date": "Dec 24", "text": "Emailed the application with the React Native CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "devdefy-senior-full-stack-developer-2026-12-24", "company": "DevDefy", "role": "Senior Full-Stack Developer", "location": "Karachi (on-site, 2:30 PM to 11:30 PM)", "source": "LinkedIn post (Nida Sohail) → email", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://www.linkedin.com/in/nida-sohail-219549235/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "3 years asked, USD-pegged salary. Said upfront: NestJS only in practice projects; limited AWS, Terraform, Docker.", "activity": [{"date": "Dec 24", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "digitechdev-solutions-full-stack-developer-2026-12-24", "company": "DigiTechDev Solutions", "role": "Full Stack Developer (Next.js & WordPress)", "location": "Islamabad (Gulberg Greens, on-site, 6 AM to 3 PM)", "source": "LinkedIn post (Pakistan IT Jobs) → email", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://digitechdev.com", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Said upfront: no WordPress themes or plugins yet, limited Docker and servers.", "activity": [{"date": "Dec 24", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "mytech-solutions-senior-react-js-developer-2026-12-24", "company": "MyTech Solutions", "role": "Senior React.js Developer (also Node.js Backend)", "location": "Remote (Pakistan)", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://mytechrcm.com/jobs.html", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Sent to their general address; the official route is the form on each job page, which needs a CV upload.", "activity": [{"date": "Dec 24", "text": "Emailed the application with the Frontend CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "helixora-solutions-payment-engineer-2026-12-24", "company": "Helixora Solutions", "role": "Payment Engineer (Full Stack)", "location": "Islamabad (on-site)", "source": "freehire → email", "stage": "Awaiting reply", "appliedOn": "2026-12-24", "link": "https://freehire.me/jobs/payment-engineer-full-stack-fintech-helixora-solutions-mropkus3", "nextAction": "Prepare for the interview; nudge them on Jan 8 if no slot", "due": "2027-01-08", "notes": "A stretch, posted 13 Dec. Said upfront: payments on the app side only, no ledger, KYC/AML or PCI work.", "activity": [{"date": "Dec 24", "text": "Emailed the application with the Full Stack CV"}, {"date": "Dec 25", "text": "They replied: send the CV on WhatsApp for the next step and an interview slot"}, {"date": "Dec 26", "text": "CV sent on WhatsApp"}, {"date": "Jan 2", "text": "They said on WhatsApp that interviews may start next week"}]},
  {"id": "orcatech-global-mern-stack-developer-2026-12-24", "company": "Orcatech Global", "role": "MERN Stack Developer (Web & App)", "location": "Karachi (Gulshan-e-Iqbal, on-site)", "source": "LinkedIn post (Bushi Khan) → email", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://www.linkedin.com/in/bushi-khan-57904823/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Strong fit: MERN plus React Native, 2+ years. Free-mail address: check the company before an interview.", "activity": [{"date": "Dec 24", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "bali-tech-full-stack-developer-2026-12-24", "company": "Bali Tech", "role": "Full Stack Developer", "location": "Islamabad (I-9, on-site, 7 PM to 5 AM)", "source": "LinkedIn post (Muhammad Arslan Khalid) → email", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://www.linkedin.com/in/muhammad-arslan-khalid-904150226/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "No stack named in the post; asked for it and the pay. Night shift.", "activity": [{"date": "Dec 24", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "axi-technologies-mobile-app-developer-maps-gis-2026-12-24", "company": "AXI Technologies", "role": "Mobile App Developer - Maps & GIS", "location": "Islamabad (on-site)", "source": "LinkedIn post (Pakistan IT Jobs) → company email", "stage": "Draft", "appliedOn": "2026-12-24", "link": "https://axitechnologies.ai", "nextAction": "Not delivered: call their Islamabad office or message them on LinkedIn", "due": "2026-12-28", "notes": "Very close fit: Mapbox apps live on both stores. Their Google Form is closed and the address on their website bounced on Dec 24.", "activity": [{"date": "Dec 24", "text": "Emailed the application with the React Native CV"}, {"date": "Dec 24", "text": "Email bounced"}]},
  {"id": "eventus-mobile-app-developer-2026-12-24", "company": "EVENTUS", "role": "Mobile App Developer (Flutter / React Native)", "location": "Remote (company in Jodhpur, India)", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://www.linkedin.com/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "React Native CV attached. Said upfront: no Flutter. Asked for the salary range and contract type. Confirm they can hire and pay someone in Pakistan.", "activity": [{"date": "Dec 24", "text": "Emailed the application with the React Native CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "zk-group-full-stack-web-mobile-app-developer-2026-12-24", "company": "ZK Group Holdings", "role": "Full-Stack Web & Mobile App Developer", "location": "Remote (company in Gloucester, UK)", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://www.linkedin.com/company/zkgroup-co/", "nextAction": "Wait for a reply; last follow-up on Jan 9 if none", "due": "2027-01-09", "notes": "Full Stack CV attached. Said upfront: React Native not Flutter, mainly Node.js not Laravel, limited AWS. Get a written contract; no unpaid work.", "activity": [{"date": "Dec 24", "text": "Emailed the application with the Full Stack CV"}, {"date": "Dec 24", "text": "Opened by them (your note); no reply yet"}, {"date": "Dec 26", "text": "WhatsApp message sent with the Full Stack CV"}, {"date": "Jan 2", "text": "Follow-up email sent"}]},
  {"id": "broadstone-frontend-developer-react-2026-12-24", "company": "Broadstone Technologies", "role": "Frontend Developer (React.js)", "location": "Lahore (Gulberg, on-site)", "source": "LinkedIn post (Maryam Faraz) → Google Form", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://forms.gle/RDp7oNerpvcuKkD29", "nextAction": "Wait for a reply; follow up with Maryam on LinkedIn on Dec 31 if none", "due": "2026-12-31", "notes": "2-3 years asked. The post had 87 reactions on Dec 24. Maryam Faraz (HR) is a LinkedIn connection.", "activity": [{"date": "Dec 24", "text": "Submitted the Google Form application"}]},
  {"id": "a7-group-software-developer-full-stack-2026-12-23", "company": "A7 Group", "role": "Software Developer (Full Stack, 2-5 years)", "location": "Lahore (Garden Town, on-site)", "source": "Instagram ad → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.instagram.com/a7gre/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Said upfront: no Bitrix24, limited AWS.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "opsbox-ai-full-stack-engineer-contract-2026-12-23", "company": "OpsBox AI", "role": "Full Stack Engineer (contract)", "location": "Remote (LATAM / APAC incl. Pakistan)", "source": "TrueHire post → founder email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://torre.ai/post/NwqMZxPw-opsbox-ai-full-stack-engineer-2", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Asks 6+ years; said upfront I have 3.5 and no ERP/carrier APIs. Official route is Torre (needs an account).", "activity": [{"date": "Dec 23", "text": "Emailed the founder with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "macinno-digital-full-stack-developer-claude-specialist-2026-12-23", "company": "Macinno Digital", "role": "Full Stack Developer - Claude Specialist", "location": "Remote (contract / project basis)", "source": "Company careers page → apply form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://macinno.io/careers/", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Full Stack CV attached. Asks 5+ years; said upfront I have 3.5. Led with repocards and Claude Code work.", "activity": [{"date": "Dec 23", "text": "Applied through the macinno.io form with the Full Stack CV"}]},
  {"id": "nsw-electrical-contractor-website-developer-2026-12-23", "company": "Electrical contractor in NSW (name not given)", "role": "Website Developer (freelance, 5-page site)", "location": "Remote (client in NSW, Australia)", "source": "Facebook post → Google Form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://forms.gle/51TPbt8nNGvuz11M7", "nextAction": "Wait for a reply on WhatsApp or email", "due": "2026-12-30", "notes": "Freelance gig. Sent 6 live site samples (agency site, funeral services, local shop, real estate, DawaLens, Media X), price, 10-14 day turnaround, client owns everything, SEO included.", "activity": [{"date": "Dec 23", "text": "Submitted the Google Form application"}]},
  {"id": "binary-vista-solutions-mobile-apps-ai-agent-developer-2026-12-23", "company": "Binary Vista Solutions", "role": "Mobile Apps & AI Agent Developer", "location": "On-site (city not stated)", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.linkedin.com/company/binary-vista-solutions/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "React Native CV attached. Asked where the office is; said Flutter/native is not my stack.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the React Native CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "mentiora-software-engineer-remote-2026-12-23", "company": "Mentiora", "role": "Software Engineer (remote)", "location": "Zurich / Remote", "source": "funding news (Tech Funding News) → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://mentiora.ai/jobs/software-engineer/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "immersive-infotech-frontend-developer-react-2026-12-23", "company": "Immersive Infotech", "role": "Frontend Developer (React)", "location": "Remote", "source": "freehire → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://freehire.me/jobs/frontend-developer-react-immersive-infotech-rlaookui", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Frontend CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Frontend CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "aesona-product-engineer-open-application-2026-12-23", "company": "Aesona", "role": "Product engineer (open application)", "location": "Remote", "source": "funding news (SiliconANGLE) → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.aesona.com", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "farmevo-technologies-react-react-native-engineer-open-applic-2026-12-23", "company": "Farmevo Technologies", "role": "React / React Native engineer (open application)", "location": "Karachi / Remote", "source": "funding news (Dawn) → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://farmevo.ai", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "othtech-mern-stack-developer-multan-on-site-2026-12-23", "company": "OTHTECH", "role": "MERN Stack Developer (Multan, on-site)", "location": "Multan (on-site, relocating)", "source": "LinkedIn job via daily scan → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.linkedin.com/jobs/view/4502850324/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "uplift-ai-web-dashboard-engineer-open-application-2026-12-23", "company": "Uplift AI", "role": "Web / dashboard engineer (open application)", "location": "Lahore / Remote", "source": "funding news (Dawn) → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://upliftai.org", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "easezen-solutions-react-react-native-engineer-open-applicati-2026-12-23", "company": "EaseZen Solutions", "role": "React / React Native engineer (open application)", "location": "Rawalpindi/Islamabad / Remote", "source": "news (TechJuice) → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.easezensolutions.com", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}]},
  {"id": "solid-engineer-open-application-2026-12-23", "company": "Solid", "role": "Engineer (open application)", "location": "Remote", "source": "funding news → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://solid.tech/news/seed-round", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "runmap-infotech-react-native-mobile-developer-consultant-2026-12-23", "company": "Runmap Infotech", "role": "React Native Mobile Developer (Consultant)", "location": "Delhi / Remote", "source": "LinkedIn post via daily scan → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "LinkedIn post (24 Nov)", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "React Native CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the React Native CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "elevate-revenue-group-erg-web-developer-lahore-night-shift-2026-12-23", "company": "Elevate Revenue Group (ERG)", "role": "Web Developer (Lahore, night shift)", "location": "Lahore (Gulberg III, on-site, night shift)", "source": "freehire → company jobs page → email", "stage": "Awaiting reply", "appliedOn": "2026-12-23", "link": "https://ergmd.com/jobs/web-developer", "nextAction": "Wait for their review; follow up on Jan 7 if none", "due": "2027-01-07", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 2", "text": "Application form filled in"}]},
  {"id": "armada-solutions-full-stack-engineer-2026-12-23", "company": "Armada Solutions", "role": "Full-stack Engineer", "location": "Islamabad (hybrid)", "source": "freehire → company careers page → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.armadaitsolutions.com/careers", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "talent-trellis-recruiter-client-not-named-full-stack-javascr-2026-12-23", "company": "Talent Trellis (recruiter, client not named)", "role": "Full Stack JavaScript Developer (React/Next.js/Node)", "location": "Lahore (MM Alam Road, on-site)", "source": "freehire → Manatal form → apply form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.careers-page.com/talent-trellis/job/LR5RY35R", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Applied through the careers-page.com form with the Full Stack CV"}]},
  {"id": "laam-technologies-software-engineer-react-native-2026-12-23", "company": "LAAM Technologies", "role": "Software Engineer - React Native", "location": "Lahore (NASTP, on-site)", "source": "company careers board (PeopleForce) → apply form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://laam.peopleforce.io/careers/v/124675-software-engineer-react-native", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "React Native CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Applied through the laam.peopleforce.io form with the React Native CV"}]},
  {"id": "techemulsion-ai-native-software-engineer-claude-code-cursor--2026-12-23", "company": "TechEmulsion", "role": "AI-Native Software Engineer (Claude Code, Cursor, MCP)", "location": "Remote (Pakistan)", "source": "freehire → company careers page → apply form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.getagentsfrom.us/careers/ai-native-software-engineer", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Applied through the getagentsfrom.us form with the Full Stack CV"}]},
  {"id": "wise-code-studio-full-stack-developer-mern-next-js-stripe-2026-12-23", "company": "Wise Code Studio", "role": "Full Stack Developer (MERN + Next.js + Stripe)", "location": "Lahore (Gulberg III, on-site)", "source": "freehire (Pintern copy) → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://wisecodestudio.com", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "tekxs-software-engineer-full-stack-saas-ai-automation-2026-12-23", "company": "TEKXS", "role": "Software Engineer (Full-Stack, SaaS & AI Automation)", "location": "Lahore (on-site)", "source": "freehire → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://tekxs.com", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "code-informatics-founding-engineer-full-stack-2026-12-23", "company": "CODE Informatics", "role": "Founding Engineer - Full Stack", "location": "Islamabad (hybrid)", "source": "freehire → company careers page → apply form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://codeinformatics.com/jobs/founding-engineer-full-stack-robotics-background-preferred/", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Applied through the codeinformatics.com form with the Full Stack CV"}]},
  {"id": "techelix-fullstack-developer-react-mern-2026-12-23", "company": "Techelix", "role": "FullStack Developer [React / MERN]", "location": "Karachi (on-site, relocating)", "source": "freehire → company careers page → apply form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://techelix.co/careers/fullstack-developer-react-mern/", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Applied through the techelix.co form with the Full Stack CV"}]},
  {"id": "hr-navigator-recruiter-lahore-client-frontend-engineer-2026-12-23", "company": "HR Navigator (recruiter, Lahore client)", "role": "Frontend Engineer", "location": "Lahore (DHA Phase 1, on-site)", "source": "ATS search (Manatal) → apply form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.careers-page.com/navigatorhr/job/4R6WYRW7", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Frontend CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Applied through the careers-page.com form with the Frontend CV"}]},
  {"id": "hr-navigator-recruiter-european-startup-client-junior-to-mid-2026-12-23", "company": "HR Navigator (recruiter, European startup client)", "role": "Junior to Mid-Level Full Stack Developer (Web & Mobile)", "location": "Lahore", "source": "ATS search (Manatal) → apply form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.careers-page.com/navigatorhr/job/7X75376X", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "React Native CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Applied through the careers-page.com form with the React Native CV"}]},
  {"id": "hr-navigator-recruiter-full-stack-developer-nestjs-next-js-2026-12-23", "company": "HR Navigator (recruiter)", "role": "Full Stack Developer (NestJS + Next.js)", "location": "Lahore", "source": "ATS search (Manatal) → apply form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.careers-page.com/navigatorhr/job/5W8V64R3", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Applied through the careers-page.com form with the Full Stack CV"}]},
  {"id": "techsurge-private-limited-front-end-developer-react-js-remot-2026-12-23", "company": "Techsurge Private Limited", "role": "Front End Developer (React JS), Remote Pakistan", "location": "Remote (Pakistan)", "source": "ATS search (Manatal) → apply form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.careers-page.com/techsurge-private-limited/job/6388R3V5", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Frontend CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Applied through the careers-page.com form with the Frontend CV"}]},
  {"id": "taraki-recruiter-for-a-saudi-startup-react-developer-with-ai-2026-12-23", "company": "Taraki (recruiter) for a Saudi startup", "role": "React Developer with AI Engineering", "location": "Lahore (Wapda Town, on-site)", "source": "ATS search (Manatal) → apply form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.careers-page.com/taraki-search/job/3W68XWYV", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Applied through the careers-page.com form with the Full Stack CV"}]},
  {"id": "taraki-recruiter-for-safepay-frontend-engineer-safepay-hq-2026-12-23", "company": "Taraki (recruiter) for Safepay", "role": "Frontend Engineer - Safepay HQ", "location": "Karachi (relocating)", "source": "ATS search (Manatal) → apply form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.careers-page.com/taraki-search/job/3W6W9WXW", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Frontend CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Applied through the careers-page.com form with the Frontend CV"}]},
  {"id": "hul-hub-front-end-developer-react-2026-12-23", "company": "Hul Hub", "role": "Front end developer (React)", "location": "Karachi (relocating)", "source": "ATS search (Manatal) → apply form", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.careers-page.com/hulhub/job/L8X34V33", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Frontend CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Applied through the careers-page.com form with the Frontend CV"}]},
  {"id": "boundless-technologies-full-stack-developer-mern-next-js-2026-12-23", "company": "Boundless Technologies", "role": "Full Stack Developer (MERN / Next.js)", "location": "Karachi (relocating)", "source": "freehire → careers page (role delisted, CVs invited) → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.boundlesstech.net/career", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "barqsol-technologies-mobile-application-developer-react-nati-2026-12-23", "company": "Barqsol Technologies", "role": "Mobile Application Developer (React Native)", "location": "Lahore (DHA Phase 5, on-site)", "source": "freehire (LinkedIn post closed) → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.barqsol.com", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "React Native CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the React Native CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "ace-on-technology-react-js-developer-full-stack-mern-karachi-2026-12-23", "company": "Ace On Technology", "role": "React JS Developer (+ Full Stack MERN, Karachi)", "location": "Rawalpindi / Karachi (relocating)", "source": "company careers page → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://aceontechnology.com/careers", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "veyorabyte-full-stack-developer-next-js-node-js-2026-12-23", "company": "Veyorabyte", "role": "Full-Stack Developer (Next.js / Node.js)", "location": "Lahore (DHA Phase 6, on-site)", "source": "company careers page → email", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://veyorabyte.com/careers/full-stack-developer-nextjs-node", "nextAction": "Wait for a reply; check again on Jan 9", "due": "2027-01-09", "notes": "Full Stack CV attached. Address bounced (not found).", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV (bounced)"}, {"date": "Jan 2", "text": "Application form received (their confirmation email)"}]},
  {"id": "digixvalley-full-stack-developer-mern-2026-12-23", "company": "Digixvalley", "role": "Full Stack Developer (MERN)", "location": "Lahore (Garden Town, on-site)", "source": "Rozee/Indeed ad → company careers email → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.rozee.pk/associate-full-stack-developer-lahore-jobs-2030020", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "mhsoft-techs-typescript-developer-2026-12-23", "company": "Mhsoft Techs", "role": "TypeScript Developer", "location": "Islamabad/Rawalpindi (relocating)", "source": "LinkedIn job → company contact page → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.linkedin.com/jobs/view/4499935527/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "digital-ride-front-end-developer-2026-12-23", "company": "Digital Ride", "role": "Front End Developer", "location": "Karachi (relocating)", "source": "Rozee/ITJobsInPakistan ad → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.rozee.pk/front-end-developer-karachi-jobs-2027846", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Frontend CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Frontend CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "adlooper-ai-full-stack-developer-2026-12-23", "company": "Adlooper", "role": "AI Full Stack Developer", "location": "Lahore (on-site, 12-9 PM)", "source": "Rozee/ITJobsInPakistan ad → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.rozee.pk/ai-full-stack-developer-lahore-jobs-2027762", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "taskdesk-software-engineer-remote-anywhere-2026-12-23", "company": "Taskdesk", "role": "Software Engineer (remote, anywhere)", "location": "Remote (anywhere)", "source": "HN Who is hiring (Dec 2026) → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://taskdesk.dev/careers", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}]},
  {"id": "skyware-it-solutions-mid-level-full-stack-developer-2026-12-23", "company": "Skyware IT Solutions", "role": "Mid-Level Full Stack Developer", "location": "Peshawar / Remote (asked)", "source": "LinkedIn post via daily scan (20 Nov) → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://www.linkedin.com/company/skyware-it-solutions-private-limited/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. Part of the 23 Dec batch of 50.", "activity": [{"date": "Dec 23", "text": "Emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "devsinc-software-engineer-frontend-2026-12-23", "company": "Devsinc", "role": "Software Engineer - Frontend", "location": "Lahore · On-site", "source": "Workable (found by ATS search)", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://apply.workable.com/devsinc-17/j/2A641AD47B/", "nextAction": "Wait for a reply; check again on Jan 9", "due": "2027-01-09", "notes": "Form filled with Frontend CV + cover letter; Cloudflare check blocks automated submit.", "activity": [{"date": "Dec 23", "text": "Form filled with the Frontend CV; waiting for your step"}, {"date": "Jan 2", "text": "Application form received (their confirmation email)"}]},
  {"id": "apollo-private-wealth-wealth-circle-full-stack-software-engi-2026-12-23", "company": "Apollo Private Wealth (Wealth Circle)", "role": "Full-Stack Software Engineer", "location": "Lahore · Hybrid", "source": "Personio (company board)", "stage": "Applied", "appliedOn": "2026-12-24", "link": "https://apollo-private-wealth.jobs.personio.com/job/2836053", "nextAction": "Wait for a reply; follow up on Dec 31 if none", "due": "2026-12-31", "notes": "Python/Django-first backend (gap). Full Stack CV. LLM answer: repocards (the \"constructor\" crash fixed in 0.1.1) and Hopn (trip direction fix): be ready to explain both. 200+ LinkedIn applicants.", "activity": [{"date": "Dec 23", "text": "Form filled with the Full Stack CV; waiting for your step"}, {"date": "Dec 24", "text": "Submitted the form with the LLM answer"}]},
  {"id": "macrocoderz-full-stack-developer-remote-2026-12-23", "company": "MacroCoderz", "role": "Full-stack Developer (remote)", "location": "Remote (worldwide)", "source": "Company careers page → email", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://macrocoderz.com/careers/full-stack-developer", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Full Stack CV attached. The careers form failed, so applied by email as the page suggested.", "activity": [{"date": "Dec 23", "text": "Form filled with the Full Stack CV; waiting for your step"}, {"date": "Dec 23", "text": "Form did not send; emailed the application with the Full Stack CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "10pearls-fitness-saas-client-frontend-react-ember-2026-12-23", "company": "10Pearls (fitness SaaS client)", "role": "Frontend React/Ember", "location": "Remote", "source": "JazzHR (ATS search)", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://10pearls.applytojob.com/apply/KqDYKxUH4p/Frontend-ReactEmber", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "Ember is new to you; React fits.", "activity": [{"date": "Dec 23", "text": "Form filled with the Frontend CV; waiting for your step"}, {"date": "Dec 23", "text": "Submitted; confirmation email received"}]},
  {"id": "creative-chaos-software-engineer-react-native-2026-12-23", "company": "Creative Chaos", "role": "Software Engineer - React Native", "location": "Remote · Pakistan", "source": "Workable (ATS search)", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://apply.workable.com/creativechaos/j/B08909851F/", "nextAction": "Wait for a reply; follow up on Dec 30 if none", "due": "2026-12-30", "notes": "1-3 yrs role; salary fields filled (PKR 200k current / 250k desired).", "activity": [{"date": "Dec 23", "text": "Form filled with the React Native CV; waiting for your step"}, {"date": "Dec 23", "text": "Submitted; confirmation email received"}]},
  {"id": "vappar-javascript-front-end-developer-react-2026-12-23", "company": "Vappar", "role": "Javascript Front-End Developer (React)", "location": "Islamabad · On-site", "source": "Freshteam (ATS search)", "stage": "Draft", "appliedOn": "2026-12-23", "link": "https://vappar.freshteam.com/jobs/SuO7VTJc-HBf/javascript-front-end-developer", "nextAction": "Tick the reCAPTCHA box and press Submit", "due": "2026-12-24", "notes": "Relocation to Islamabad needed.", "activity": [{"date": "Dec 23", "text": "Form filled with the Frontend CV; waiting for your step"}]},
  {"id": "pavago-us-client-full-stack-developer-next-js-app-router-2026-12-23", "company": "Pavago (US client)", "role": "Full-Stack Developer (Next.js App Router)", "location": "Remote · Pakistan", "source": "Workable (ATS search)", "stage": "Awaiting reply", "appliedOn": "2026-12-23", "link": "https://apply.workable.com/pavago/j/9FAF29BA75/", "nextAction": "Wait for Pavago to match you with a client; check the profile page on Jan 9", "due": "2027-01-09", "notes": "Asked USD 1,500/month; WhatsApp screening next.", "activity": [{"date": "Dec 23", "text": "Form filled with the Full Stack CV; waiting for your step"}, {"date": "Dec 23", "text": "Submitted; confirmation email received"}, {"date": "Jan 2", "text": "Intro videos and all questions done; Pavago made the profile"}]},
  {"id": "pavago-us-client-mobile-app-developer-react-native-2026-12-23", "company": "Pavago (US client)", "role": "Mobile App Developer (React Native)", "location": "Remote · Pakistan", "source": "Workable (ATS search)", "stage": "Applied", "appliedOn": "2026-12-23", "link": "https://apply.workable.com/pavago/j/F12B5F0F66/", "nextAction": "Wait for Pavago to match you with a client; check the profile page on Jan 9", "due": "2027-01-09", "notes": "Asked USD 1,500/month; said no in-app purchases yet.", "activity": [{"date": "Dec 23", "text": "Form filled with the React Native CV; waiting for your step"}, {"date": "Dec 23", "text": "Submitted; confirmation email received"}, {"date": "Jan 2", "text": "Intro videos and all questions done; Pavago made the profile"}]},
  {"id": "pavago-us-client-ai-product-engineer-full-stack-2026-12-23", "company": "Pavago (US client)", "role": "AI Product Engineer (Full Stack)", "location": "Remote · Pakistan", "source": "Workable (ATS search)", "stage": "Draft", "appliedOn": "2026-12-23", "link": "https://apply.workable.com/pavago/j/F280D10F6F/", "nextAction": "Tick Cloudflare 'Verify you are human'", "due": "2026-12-24", "notes": "Asked USD 1,500/month.", "activity": [{"date": "Dec 23", "text": "Form filled with the Full Stack CV; waiting for your step"}]},
  {"id": "babalomda-frontend-web-developer-2026-12-22", "company": "Bab Alomda Information Technology", "role": "Frontend Web Developer (React.js / WordPress / Vue.js)", "location": "Dubai, UAE · On-site, immediate joiner", "source": "LinkedIn post → email (hr@ + hr2@)", "stage": "Applied", "appliedOn": "2026-12-22", "link": "https://babalomda.com", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Gaps stated: no WordPress or Vue in production (React is main). Skipped their Backend role (MQTT, Golang, PHP). Frontend CV + Media X, Hopn, GitHub links.", "activity": [{"date": "Dec 22", "text": "Emailed HR (both addresses) with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "voxali-frontend-2026-12-21", "company": "Voxali (remote recruitment agency, UK & US clients)", "role": "Frontend Developer", "location": "Remote", "source": "Threads post (@voxalijobs) → voxali.net apply form", "stage": "Applied", "appliedOn": "2026-12-21", "link": "https://voxali.net/apply", "nextAction": "Watch for their confirmation email; an optional 1-minute intro video gets you reviewed faster", "due": "2026-12-28", "notes": "Agency, free for candidates. Frontend CV uploaded; no video added (optional, you can add one from their confirmation email).", "activity": [{"date": "Dec 21", "text": "Form submitted (confirmation shown)"}]},
  {"id": "berlin-bakery-website-2026-12-21", "company": "Berlin Fed (restaurant + bakery, Germany)", "role": "Freelance bakery website (Next.js, no PHP)", "location": "Remote · Freelance", "source": "Threads post (@berlin_ceo070) → DM", "stage": "Applied", "appliedOn": "2026-12-21", "link": "https://www.threads.com/@berlin_ceo070/post/DhKIZrwiG5o", "nextAction": "If they accept the message request: offer a demo page from one of their designs; decide your project rate first", "due": "2026-12-24", "notes": "Verified account, 1,168 followers, still interviewing (pinned reply), asks applicants for a demo. 127 replies, so competition. Sent Next.js pitch + Media X + GitHub.", "activity": [{"date": "Dec 21", "text": "Threads DM (message request) sent"}, {"date": "Dec 22", "text": "Follow-up DM drafted for you to send"}]},
  {"id": "pathan-growth-hub-web-developer-2026-12-21", "company": "Pathan Growth Hub", "role": "Web Developer (work from home)", "location": "Remote", "source": "Threads post (@pathan_growth_hub) → DM", "stage": "Applied", "appliedOn": "2026-12-21", "link": "https://www.threads.com/@pathan_growth_hub/post/DhNOV2ljKZn", "nextAction": "Wait for them to accept the message request", "due": "2026-12-28", "notes": "Weak lead: 6-follower digital marketing page, AI-generated post, no details. Asked where to send the CV.", "activity": [{"date": "Dec 21", "text": "Threads DM (message request) sent"}]},
  {"id": "techerudite-mern-2026-12-21", "company": "Techerudite", "role": "MERN Stack Developer (US clients, night shift)", "location": "Not stated (India company); asked remote", "source": "LinkedIn post (Jagriti Tiwari) → email", "stage": "Applied", "appliedOn": "2026-12-21", "link": "https://www.linkedin.com/posts/jagriti-tiwari-77855b228_urgenthiring-mernstackdeveloper-nodejs-share-7539572380558577664-xWQ5/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Node/React, JWT/OAuth, AI coding tools; 10 PM–7 AM shift OK. Gaps stated: AWS, GraphQL. Full Stack CV.", "activity": [{"date": "Dec 21", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "navspark-ai-mobile-app-developer-2026-12-21", "company": "NavSpark AI", "role": "Mobile App Developer (React Native)", "location": "Not stated (India company); asked remote", "source": "LinkedIn post (Prashant Tripathi) → email", "stage": "Applied", "appliedOn": "2026-12-21", "link": "https://www.linkedin.com/posts/prashanttripathi_hiring-navsparkai-reactnative-share-7539379052659318785-TsL-/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "1–2 yrs asked (you have 3.5, said so). Strong fit: RN, push, auth, store releases, AI tools. React Native CV.", "activity": [{"date": "Dec 21", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "hyvx-frontend-developer-2026-12-21", "company": "Hyvx", "role": "Frontend Developer", "location": "Noida Sector 62, India · On-site", "source": "LinkedIn post (Pallavi Chauhan) → email + DM (yours)", "stage": "Applied", "appliedOn": "2026-12-21", "link": "https://www.linkedin.com/posts/pallavi-chauhan-ba6a99193_hiring-frontenddeveloper-reactjs-share-7539310704982474752-hepe/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Long shot: on-site Noida, Indian Tier-1 (IIT/IIM) graduates only, join within a week. Asked honestly about remote. Frontend CV. DM text given to you to send.", "activity": [{"date": "Dec 21", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "syncscrum-lead-full-stack-2026-12-21", "company": "SyncScrum", "role": "Lead Full-Stack Developer", "location": "Lahore · On-site, 3 PM – 12 AM", "source": "Company careers page (you sent the link)", "stage": "Applied", "appliedOn": "2026-12-21", "link": "https://www.syncscrum.com/CareerDetail/6b214d10f3ffd54a4c11fe1c", "nextAction": "Wait for reply; follow up via their contact page after a week", "due": "2026-12-28", "notes": "Live healthcare platform. React, TypeScript, Node.js, PostgreSQL; preferred Supabase RLS, TanStack Start, AWS, payments. 3+ yrs. You filled the 4-step careers form yourself.", "activity": [{"date": "Dec 21", "text": "You submitted the careers form"}]},
  {"id": "wateen-mto-full-stack-2026-12-21", "company": "Wateen Telecom", "role": "Management Trainee Officer – Full Stack (MERN, Next.js)", "location": "Lahore", "source": "Wateen careers portal", "stage": "Applied", "appliedOn": "2026-12-21", "link": "https://careers.wateen.com/jobs?q=Full%20Stack", "nextAction": "Check status in Wateen's portal (Applied Positions); no email contact to follow up", "due": "2026-12-31", "notes": "Entry-level trainee role (posted 21 Oct; 3 openings). Exact stack match: MERN, Next.js, Node, microservices, CI/CD, AI tools. Pay likely trainee-level.", "activity": [{"date": "Dec 21", "text": "Found on Wateen's portal"}, {"date": "Dec 21", "text": "Profile created (Full Stack CV) and application submitted; status New"}]},
  {"id": "wateen-senior-software-engineer-2026-12-21", "company": "Wateen Telecom", "role": "Senior Software Engineer (Node.js + .NET Core)", "location": "Lahore", "source": "Wateen careers portal", "stage": "Draft", "appliedOn": "2026-12-21", "link": "https://careers.wateen.com/jobs?q=Software", "nextAction": "You create a Wateen careers account and apply", "due": "2026-12-24", "notes": "3-5 yrs, backend: Node.js (Express/NestJS) + .NET Core APIs, SQL Server/PostgreSQL/MongoDB, Docker. Gap: no .NET. Posted 19 Aug, may be old.", "activity": [{"date": "Dec 21", "text": "Found on Wateen's portal"}]},
  {"id": "4xp-tech-web-developer-2026-11-30", "company": "4XP Tech", "role": "Web Developer (WordPress)", "location": "Lahore · interview on Zoom", "source": "Careers email", "stage": "Closed", "appliedOn": "2026-11-30", "link": "https://4xportal.com", "nextAction": "None: you chose not to follow up (21 Dec)", "due": "2026-12-21", "notes": "Shortlisted 2 Dec: first interview 3 Dec + a WordPress test (3-page site with Elementor/Divi/WPBakery, 3 h, screen recording). Not done or answered. Apology draft saved in Gmail Drafts. You have no WordPress experience yet.", "activity": [{"date": "Nov 30", "text": "Applied by email"}, {"date": "Dec 2", "text": "Interview invitation + WordPress test"}, {"date": "Dec 21", "text": "Apology draft saved (not sent)"}, {"date": "Dec 21", "text": "You decided to let it go; draft not sent"}]},
  {"id": "beyond-chatter-podcast-website-2026-12-21", "company": "Beyond Chatter (podcast, Isha Dalmia)", "role": "Freelance Website Developer (podcast site)", "location": "Remote · Freelance project", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-21", "link": "https://www.linkedin.com/posts/isha-dalmia-30b876281_websitedevelopment-freelancers-podcast-share-7540669775962685440-_N2H/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "111 comments, mostly agencies. Said honestly no podcast site yet; pitched episode pages, auto-import from the podcast feed, platform links, SEO (Lighthouse 82→100). Sent Media X live link + Hopn. Frontend CV.", "activity": [{"date": "Dec 21", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "hsj-solutions-full-stack-2026-12-21", "company": "HSJ Solutions", "role": "Full Stack Developer (MERN)", "location": "Johar Town, Lahore · On-site", "source": "LinkedIn post (Farah Ejaz) → email", "stage": "Applied", "appliedOn": "2026-12-21", "link": "https://www.linkedin.com/posts/farah-ejaz_were-hiring-full-stack-developer-hsj-share-7540658090103345152-7abF/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Subject 'Application for Full Stack Developer'. 6+ months asked (entry-level pay likely). AWS basic stated. Full Stack CV.", "activity": [{"date": "Dec 21", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "metalogics-full-stack-ai-2026-12-21", "company": "MetaLogics", "role": "Full Stack Developer (AI Engineering)", "location": "Remote (Pakistan)", "source": "LinkedIn post (Remote Jobs page) → email", "stage": "Applied", "appliedOn": "2026-12-21", "link": "https://www.linkedin.com/posts/hiring-full-stack-developer-ai-engineering-share-7540123110633721856-Dbce/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Post lists PKR 100,000/month (below your PKR 250,000 ask). Gaps stated: no production RAG/embeddings, limited AWS. Full Stack CV.", "activity": [{"date": "Dec 21", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "hawklogix-senior-mern-2026-12-21", "company": "Hawklogix", "role": "Senior MERN Stack Developer", "location": "Johar Town Phase 2, Lahore · On-site, 3 PM – 12 AM", "source": "LinkedIn post (Hiring Logs) → email", "stage": "Applied", "appliedOn": "2026-12-21", "link": "https://www.linkedin.com/posts/hiring-mernstackdeveloper-dba-share-7539230164140843008-Ux6j/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "3+ yrs, US healthcare IT. Gaps stated: no EHR/RCM/EDI, limited AWS/Azure and CI/CD. Full Stack CV.", "activity": [{"date": "Dec 21", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "alsoug-mobile-developer-2026-12-21", "company": "Alsoug", "role": "Mid-Level to Senior Mobile Developer (Kotlin)", "location": "Not stated; asked remote or relocation with visa sponsorship", "source": "LinkedIn post (Nashwa Abdelah) → email", "stage": "Applied", "appliedOn": "2026-12-21", "link": "https://www.linkedin.com/posts/nashwa-abdelah-0589ba62_hiring-mobiledeveloper-kotlin-share-7540101177699508225-DIYz/", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Subject 'Mobile Developer'. Kotlin required: told them honestly React Native, not Kotlin. Commenters doubt it's a real opening. React Native CV.", "activity": [{"date": "Dec 21", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "awareson-senior-frontend-2026-12-20", "company": "Awareson (recruiter, international product company)", "role": "Senior Frontend Engineer (React, TypeScript, AI)", "location": "100% remote · B2B 12-month contract", "source": "LinkedIn post (Ilona Wójcik) → email", "stage": "Applied", "appliedOn": "2026-12-20", "link": "", "nextAction": "Wait for reply", "due": "2026-12-27", "notes": "Frontend CV. Pitched Claude Code daily, Lighthouse 82→100, repocards. Senior role; English C1 asked.", "activity": [{"date": "Dec 20", "text": "Emailed with CV"}]},
  {"id": "lana-recruitment-react-next-rn-2026-12-20", "company": "Lana Recruitment (client undisclosed)", "role": "React / Next.js / React Native Engineer", "location": "Not stated", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-20", "link": "", "nextAction": "Wait for reply", "due": "2026-12-27", "notes": "Asks 7+ yrs; told them honestly 3.5 yrs. Stack Next.js 16, Expo, RN, TanStack, Zod, Drizzle/Postgres. Frontend CV.", "activity": [{"date": "Dec 20", "text": "Emailed with CV"}]},
  {"id": "dawnwire-frontend-2026-12-20", "company": "Dawnwire", "role": "Frontend Developer", "location": "Not stated", "source": "Threads post (atifstudiofficial) → email", "stage": "Applied", "appliedOn": "2026-12-20", "link": "", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "HTML/CSS/JS, React/Next.js, Tailwind, Git. Frontend CV.", "activity": [{"date": "Dec 20", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "nxgen-senior-full-stack-2026-12-20", "company": "NXGen", "role": "Senior Full Stack Engineer (Node.js/Nest.js + React, AI)", "location": "Not stated; asked for remote", "source": "LinkedIn post (Tojan Faisal Izzat) → email", "stage": "Applied", "appliedOn": "2026-12-20", "link": "", "nextAction": "Wait for reply", "due": "2026-12-27", "notes": "3+ yrs. Said NestJS is working knowledge, Express is main. Full Stack CV.", "activity": [{"date": "Dec 20", "text": "Emailed with CV"}]},
  {"id": "kamayi-dev-engineer-web-2026-12-20", "company": "Kamayi", "role": "Dev Engineer (Web), React & TypeScript", "location": "Remote · Full-time", "source": "LinkedIn post (Fatima Mahmood, invite pending) → email", "stage": "Applied", "appliedOn": "2026-12-20", "link": "", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "4+ yrs asked; honest about 3.5 yrs and no Jest/RTL/Playwright yet. Frontend CV.", "activity": [{"date": "Dec 20", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "serpup-junior-frontend-2026-12-20", "company": "SerpUp", "role": "Junior Frontend Developer", "location": "Remote, anywhere", "source": "LinkedIn company post → email", "stage": "Applied", "appliedOn": "2026-12-20", "link": "", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "React/Next.js/TS dashboard; 'show your work': sent Hopn, Boolmind, repocards, Lighthouse. Frontend CV.", "activity": [{"date": "Dec 20", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "statusneo-full-stack-frontend-2026-12-20", "company": "StatusNeo", "role": "Full-Stack Engineer (Frontend Focus)", "location": "Tbilisi | Remote", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-20", "link": "", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "AI chat UI, React/TS/Vite, TanStack, Zustand. Gaps stated: Radix, Playwright/Vitest. Frontend CV.", "activity": [{"date": "Dec 20", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "premier-payfast-full-stack-2026-12-20", "company": "Premier PayFast", "role": "Full Stack Developer", "location": "Karachi", "source": "LinkedIn company post → email", "stage": "Applied", "appliedOn": "2026-12-20", "link": "https://lnkd.in/dUHPQ4Mp", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "Fintech. Open to relocating to Karachi. Full Stack CV.", "activity": [{"date": "Dec 20", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "dynetiks-web-app-developer-2026-12-20", "company": "Dynetiks", "role": "Web Developer / App Developer", "location": "Lahore · On-site", "source": "LinkedIn post → email", "stage": "Applied", "appliedOn": "2026-12-20", "link": "", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "due": "2027-01-08", "notes": "6+ months asked. Sent Full Stack + React Native CVs.", "activity": [{"date": "Dec 20", "text": "Emailed with CV"}, {"date": "Jan 1", "text": "Follow-up email sent"}]},
  {"id": "riyadh-software-engineer-2026-12-20", "company": "Undisclosed company (via Atheer Abdullah)", "role": "Software Engineer", "location": "Riyadh, Saudi Arabia · On-site", "source": "LinkedIn post → email (subject 'Software Engineer')", "stage": "Applied", "appliedOn": "2026-12-20", "link": "", "nextAction": "Wait for reply; never pay any visa fee", "due": "2026-12-27", "notes": "Max 2 yrs asked; honest 3.5 yrs. Relocation only if they sponsor the visa. Full Stack CV.", "activity": [{"date": "Dec 20", "text": "Emailed with CV"}]},
  {"id": "nepal-it-web-developer-2026-12-20", "company": "Undisclosed IT company (Nepal post)", "role": "Web Developer (React / Next.js)", "location": "Not stated; asked for remote", "source": "WhatsApp screenshot of a hiring post → email", "stage": "Applied", "appliedOn": "2026-12-20", "link": "", "nextAction": "Wait for reply", "due": "2026-12-27", "notes": "Deadline was 20 Dec 2026 (sent that day). Freshers to experienced. Full Stack CV.", "activity": [{"date": "Dec 20", "text": "Emailed with CV"}]},
  {"id": "leira-lc565-web-developer-2026-12-20", "company": "Leira Consulting (recruiter)", "role": "LC565 Web Developer", "location": "Dubai, UAE · On-site", "source": "LinkedIn post → careers email with job code", "stage": "Applied", "appliedOn": "2026-12-20", "link": "https://www.leiraconsulting.com/jobs", "nextAction": "Wait for reply", "due": "2026-12-27", "notes": "3-5 yrs; WordPress/PHP preferred (gap stated). Relocation only with visa sponsorship. Full Stack CV.", "activity": [{"date": "Dec 20", "text": "Emailed with CV"}]},
  {"id": "cybersoph-junior-react-native-2026-12-20", "company": "Cybersoph", "role": "Junior React Native Developer", "location": "Lake City, Lahore · On-site", "source": "LinkedIn post (Layeba Naeem) → careers form", "stage": "Applied", "appliedOn": "2026-12-20", "link": "https://onehq.cybersoph.com/careers/jobs/6", "nextAction": "Wait for reply", "due": "2026-12-27", "notes": "Form submitted (confirmation 'Thanks, Huzaifa, it's in.'). RN CV; current PKR 200,000, expected PKR 250,000, notice 0 days. Earlier emails to them in Mar 2026 were for other roles.", "activity": [{"date": "Dec 20", "text": "Form submitted"}]},
  {"id": "keycodes-frontend-client-relations-2026-12-20", "company": "KeyCodes", "role": "Front-End & Client Relations Specialist", "location": "Remote", "source": "LinkedIn post → WhatsApp CV + voice intro", "stage": "Applied", "appliedOn": "2026-12-26", "link": "", "nextAction": "Wait for a reply; nudge on Jan 2 if none", "due": "2027-01-02", "notes": "Message and voice script ready in the private Job-Outreach folder (WhatsApp-and-Your-Steps-2026-12-20.md).", "activity": [{"date": "Dec 20", "text": "Message drafted"}, {"date": "Dec 26", "text": "WhatsApp message sent with the Frontend CV"}]},
  {"id": "saudi-mobile-app-developer-2026-12-20", "company": "Undisclosed company (via Eva Nasser)", "role": "Mobile App Developer (Flutter/Kotlin/Swift, camera)", "location": "Saudi Arabia · visa provided", "source": "LinkedIn post → WhatsApp", "stage": "Applied", "appliedOn": "2026-12-26", "link": "https://lnkd.in/ensH_H4c", "nextAction": "Wait for a reply; never pay a visa or processing fee", "due": "2027-01-02", "notes": "Wants Flutter/native + camera/face detection. Honest message drafted.", "activity": [{"date": "Dec 20", "text": "Message drafted"}, {"date": "Dec 26", "text": "WhatsApp message sent with the React Native CV"}]},
  {"id": "uk-client-frontend-pakistanrecruitment-2026-12-20", "company": "Pakistan Recruitment (UK healthcare e-commerce client)", "role": "Remote Front-End Developer", "location": "Remote from Pakistan", "source": "LinkedIn post (Hassam Khan) → form", "stage": "Draft", "appliedOn": "2026-12-20", "link": "https://pakistanrecruitment.com/jobs/remote-front-end-developer-uk-client-pk-based/", "nextAction": "Needs your video/audio intro URL, then I submit", "due": "2026-12-22", "notes": "Mandatory intro URL. Gaps: Sanity CMS, test-first.", "activity": [{"date": "Dec 20", "text": "Form checked"}]},
  {"id": "uk-client-full-stack-pakistanrecruitment-2026-12-20", "company": "Pakistan Recruitment (UK healthcare e-commerce client)", "role": "Remote Full Stack Developer", "location": "Remote from Pakistan", "source": "LinkedIn post (Hassam Khan) → form", "stage": "Draft", "appliedOn": "2026-12-20", "link": "https://pakistanrecruitment.com/jobs/remote-full-stack-developer-uk-client-pk-based/", "nextAction": "Needs your video/audio intro URL, then I submit", "due": "2026-12-22", "notes": "Mandatory intro URL. Gaps: Supabase RLS, Drizzle, Liquibase, Vitest.", "activity": [{"date": "Dec 20", "text": "Form checked"}]},
  {"id": "begun-ai-native-engineer-panel-2026-12-20", "company": "Begun (formerly Ethos)", "role": "AI-Native Software Engineer, paid expert panel", "location": "Remote · hourly", "source": "Threads post → Begun app", "stage": "Draft", "appliedOn": "2026-12-20", "link": "", "nextAction": "You create a Begun account and do the 10-minute AI interview", "due": "2026-12-24", "notes": "Expert-panel gig (interviews, surveys, model testing).", "activity": [{"date": "Dec 20", "text": "Noted"}]},
  {
    id: "saarthi-ai-sde1-react-native-2026-11-24",
    company: "Saarthi AI Private Limited",
    role: "SDE-1 React Native Developer (Full-Time)",
    location: "India (Delhi HQ) · applied as remote from Lahore",
    source: "LinkedIn post by the CEO (Vishal Jain) → email to HR",
    stage: "Applied",
    appliedOn: "2026-11-24",
    link: "https://www.linkedin.com/posts/vishal-jain-saarthiai_hiring-reactnative-sde1-share-7530540995638390784-TBds/",
    nextAction: "Follow up with HR if no reply; check the LinkedIn thread with Vishal Jain",
    due: "2026-12-01",
    notes: "1–3 yrs RN. Emailed HR with the React Native CV, Hopn store links, GitHub; current PKR 200,000/month, expected USD 1,500/month remote, immediate start. Also sent Vishal Jain a free LinkedIn message (open profile; no invitation note used).",
    activity: [{ date: "Nov 24", text: "Emailed HR + LinkedIn message to the CEO" }]
  },
  {
    id: "abul-khair-web-app-project-2026-11-24",
    company: "Abul Khair (independent project)",
    role: "Web/App Developer for a new project",
    location: "Remote",
    source: "LinkedIn post (contact by email)",
    stage: "Applied",
    appliedOn: "2026-11-24",
    link: "",
    nextAction: "Wait for the project outline; suggest stack and timeline",
    due: "2026-11-28",
    notes: "Post asked for a web/app developer or team. Emailed the Full Stack CV, Hopn, Boolmind, Media X, Upwork; asked for a short project outline.",
    activity: [{ date: "Nov 24", text: "Email with CV sent" }]
  },
  {
    id: "ours-socially-freelance-android-rn-2026-11-24",
    company: "ours Socially",
    role: "Freelance Android App Developer (React Native preferred)",
    location: "Remote · Freelance",
    source: "Post shared by you → WhatsApp (no calls)",
    stage: "Draft",
    appliedOn: "2026-11-24",
    link: "",
    nextAction: "You send the prepared WhatsApp message + React Native CV",
    due: "2026-11-25",
    notes: "Message ready in the private Job-Outreach folder (Ours-Socially-WhatsApp-Message-2026-11-24.md). Number looks Indian (+91).",
    activity: [{ date: "Nov 24", text: "WhatsApp message drafted" }]
  },
  {
    id: "visnext-full-stack-ror-react-2026-11-24",
    company: "Visnext Software Solutions",
    role: "Full Stack Developer (Ruby on Rails + React)",
    location: "Lahore · On-site",
    source: "LinkedIn post you shared → Google Form",
    stage: "Applied",
    appliedOn: "2026-11-24",
    link: "https://forms.gle/7fvHXJK68CSTdU7v8",
    nextAction: "Wait for a call; before any interview, learn Rails basics (MVC, Active Record, migrations, routes, REST controllers)",
    due: "2026-12-01",
    notes: "1–3 yrs, RoR + React. Form answers: React 3.5 yrs; no Rails in production yet, fast learner and can start on Rails straight away (his words), Node/Express + Laravel back-end experience maps to Rails; GitHub + Hopn + repocards links; current PKR 200,000, expected PKR 250,000; Full Stack CV. Earlier Visnext emails (2023) were for an Associate Software Engineer role.",
    activity: [{ date: "Nov 24", text: "Form submitted (confirmation shown)" }]
  },
  {
    id: "plra-assistant-director-software-dev-2026-11-24",
    company: "Punjab Land Records Authority (PLRA)",
    role: "Assistant Director Software Development (Full Stack .NET Developer)",
    location: "Lahore · HQ Multan Road · 3-year contract",
    source: "News article → jobs.punjab.gov.pk",
    stage: "Draft",
    appliedOn: "2026-11-24",
    compensation: "PKR 145,000–150,000 + PKR 100,000 technical allowance (advertised)",
    link: "https://jobs.punjab.gov.pk/new_recruit/job_detail/assistant-director-software-development-full-stack-net-developer",
    nextAction: "YOU apply on jobs.punjab.gov.pk before Tue 25 Nov, 5:00 PM (needs CNIC, domicile, attested degrees, experience letters, photos). Guide: Career/Job-Outreach/PLRA-Application-Guide-2026-11-24.md",
    due: "2026-11-25",
    notes: "6 posts. BSCS 4-yr + 3 yrs, age 24–34: he meets these. Stack: React accepted on the front end, but C#/ASP.NET Core/SQL Server on the back end (gap). Other government IT roles checked and not a fit (5–8 yrs or PHP/GIS).",
    activity: [{ date: "Nov 24", text: "Checked the official listing; guide with ready-to-paste text prepared" }]
  },
  {
    id: "karing-ai-forward-deployed-engineer-2026-11-24",
    company: "Karing AI",
    role: "Forward Deployed Engineer (voice AI agents)",
    location: "Remote · full-time · US healthcare clients",
    source: "LinkedIn post you shared → Google Form",
    stage: "Applied",
    appliedOn: "2026-11-24",
    link: "https://forms.gle/GL7Vi57GzSu6q44k7",
    nextAction: "Wait for a reply; prepare voice-agent basics (Vapi/Retell/Twilio, STT → LLM → TTS, call flows, edge cases)",
    due: "2026-12-01",
    notes: "AI engineering role applied at your explicit ask. Form: Lahore, expected PKR 250,000/month, Mid-Level (3–7 yrs), Python + JS/TS + React + Node.js, start 25 Nov, Full Stack CV (compact PDF). Said honestly: LLM features, scheduled agents, n8n and Kokoro TTS done, but no phone voice agent shipped yet. Challenge story: the Hopn live-ride trip-switch bug and map fixes.",
    activity: [{ date: "Nov 24", text: "Form submitted (Karing's confirmation page shown)" }]
  },
  {
    id: "hirealpha-mobile-app-developer-qatar-2026-11-22",
    company: "HireAlpha (recruiter, client in Qatar)",
    role: "Mobile App Developer (Android & iOS)",
    location: "Qatar · On-site",
    source: "LinkedIn post (recruiter Mehma Singh), email in post",
    stage: "Applied",
    appliedOn: "2026-11-22",
    link: "https://www.linkedin.com/posts/mehma-singh-685a72302_hiring-mobileappdeveloper-flutter-share-7529826804224798720-S_Kf/",
    nextAction: "Wait for a reply; confirm visa sponsorship before anything else",
    due: "2026-11-29",
    notes: "Must-have React JS, DevOps, Android and iOS programming, web APIs; notice max 30 days. Mobile App Developer CV. Gaps stated: cross-platform (React Native) not native Kotlin/Swift; DevOps at deployment level. Asked whether visa sponsorship is included (his rule for jobs abroad).",
    activity: [{ date: "Nov 22", text: "Emailed CV (no bounce)" }]
  },
  {
    id: "mohd-r-freelance-mobile-2026-11-22",
    company: "Mohd R. (Singsys developer, freelance projects)",
    role: "Mobile App Developer (freelance / project-based)",
    location: "Remote · India-based poster",
    source: "LinkedIn post (asked for CV, portfolio and project charges by DM)",
    stage: "Applied",
    appliedOn: "2026-11-22",
    link: "https://www.linkedin.com/posts/mohd-r-79b8401b1_hiring-freelancedeveloper-projectbasedwork-share-7529564910419185665-xYbr/",
    nextAction: "If he accepts the connection, send CV + portfolio and quote per project",
    notes: "React Native/Flutter, Firebase, payments, push notifications. DM needs Premium, so sent a connection request with a note (used 1 of 2 remaining personalized notes for November). Charges: 'depend on scope, happy to quote'. 49 comments on the post, so competition is high.",
    activity: [{ date: "Nov 22", text: "Connection request with note sent (pending)" }]
  },
  {
    id: "codenzy-full-stack-engineer-2026-11-22",
    company: "Codenzy",
    role: "Full-Stack Engineer (ReactJS, NodeJS)",
    location: "Lahore · On-site · US Eastern hours",
    source: "Company careers page (codenzy.com/careers)",
    stage: "Applied",
    appliedOn: "2026-11-22",
    link: "https://www.codenzy.com/careers/full-stack-engineer/",
    nextAction: "Wait for a reply; follow up 29 Nov if quiet",
    due: "2026-11-29",
    notes: "Junior to mid (6 months–2 yrs), React/Node/Express/TypeScript/PostgreSQL, AWS CI/CD, US Eastern hours. Used their subject line. Gaps stated: no production AWS, no Jest. He had already applied to Codenzy's React Developer role twice (1 Oct, 3 Nov, no reply), so the React role was not re-sent; the email mentions it.",
    activity: [{ date: "Nov 22", text: "Emailed CV (no bounce)" }]
  },
  {
    id: "eizie-front-end-developer-2026-11-22",
    company: "Eizie",
    role: "Front-End Developer (React JS)",
    location: "Listed in Canada (Ontario) · asked about remote",
    source: "Company careers page (eizie.com)",
    stage: "Applied",
    appliedOn: "2026-11-22",
    link: "https://eizie.com/careers/career-details/front-end-developer-react-js",
    nextAction: "Wait for a reply; they may only hire in Canada",
    due: "2026-11-29",
    notes: "2–4 yrs React, Redux/Context, REST, responsive. The page's Apply Now button is broken (empty link), so emailed the general address on the site. Said plainly he is in Lahore and asked if remote is possible. Front-End Developer (React JS) CV.",
    activity: [{ date: "Nov 22", text: "Emailed CV (no bounce)" }]
  },
  {
    id: "saani-systems-software-engineer-2026-11-22",
    company: "Saani Systems",
    role: "Software Engineer",
    location: "Gujranwala · Citi Housing · On-site",
    source: "LinkedIn jobs (posted 30 min earlier, early applicant)",
    stage: "Applied",
    appliedOn: "2026-11-22",
    link: "https://www.linkedin.com/jobs/view/4492336664/",
    nextAction: "Wait for a reply; they run a short paid trial task before any offer",
    due: "2026-11-29",
    notes: "Business software, dashboards and AI automation; review, test, finish and ship products with the founder. Wants 3+ yrs JS/TS + SQL (Postgres/Supabase), Git, deployment, security habits, AI coding tools. Emailed the address in the description with the Software Engineer CV and two shipped things (Hopn, repocards).",
    activity: [{ date: "Nov 22", text: "Emailed CV (no bounce)" }]
  },
  {
    id: "silver-concepts-full-stack-2026-11-22",
    company: "Silver Concepts",
    role: "Full Stack Developer",
    location: "Lahore",
    source: "Google site:linkedin.com/jobs (closed on LinkedIn; email in the description)",
    stage: "Applied",
    appliedOn: "2026-11-22",
    link: "https://www.linkedin.com/jobs/view/4491688662/",
    nextAction: "Wait for a reply; follow up 29 Nov if quiet",
    due: "2026-11-29",
    notes: "2+ yrs JS full stack, PostgreSQL, cloud, Kafka, Linux sysadmin, telecom preferred. Gaps stated honestly: no Kafka, no telecom, cloud/Linux at deployment level only. Full Stack Developer CV.",
    activity: [{ date: "Nov 22", text: "Emailed CV (no bounce)" }]
  },
  {
    id: "codebeacon-react-developer-2026-11-21",
    company: "CodeBeacon",
    role: "React Developer (Remote)",
    location: "Remote · Anywhere",
    source: "LinkedIn post you shared → codebeacon.site/careers (form broken, emailed)",
    stage: "Applied",
    appliedOn: "2026-11-21",
    link: "https://codebeacon.site/careers/react-developer",
    nextAction: "Wait for a reply; follow up 28 Nov if quiet",
    due: "2026-11-28",
    notes: "Developer learning/interview-prep site. Post: interns to 3 yrs, React/TS/Next. The careers form failed twice ('We could not send your application'), so emailed the support address the page gives, with the React Developer CV. Gap stated: no Jest/RTL. Note: careers page carries ads and all roles were posted the same day; may be a small content business.",
    activity: [{ date: "Nov 21", text: "Form failed twice; emailed CV to the address on the page (no bounce)" }]
  },
  {
    id: "lowcode-agency-full-stack-2026-11-21",
    company: "LowCode Agency",
    role: "Full Stack Developer (React, Next.js, React Native, Postgres)",
    location: "Remote · listed as LatAm",
    source: "LinkedIn post you shared → jobs.lowcode.agency",
    stage: "Draft",
    appliedOn: "2026-11-21",
    link: "https://jobs.lowcode.agency/jobs/full-stack-developer",
    nextAction: "Record a 1–2 min intro video (Loom, English) and send the link; the form auto-rejects without it. Answers and script: Career/Job-Outreach/LowCode-Agency-Application-2026-11-21.md",
    notes: "Very strong stack match (React, Next.js, React Native, TypeScript, Postgres, daily AI coding tools). Listed for LatAm; their 'Secret Flavor' general application is open to remote applicants anywhere. Salary answer prepared: USD 1,500/month.",
    activity: [{ date: "Nov 21", text: "Form read; answers and video script prepared; waiting on your video link" }]
  },
  {
    id: "prg-full-stack-developer-2026-11-21",
    company: "Progressive Resource Group",
    role: "Full Stack Developer",
    location: "Lahore · Gulberg, Jail Road · On-site · 6 PM–3 AM PKT",
    source: "LinkedIn post you shared (email in post)",
    stage: "Applied",
    appliedOn: "2026-11-21",
    nextAction: "Wait for a reply; follow up 28 Nov if quiet",
    due: "2026-11-28",
    notes: "Asks 2–5 yrs, React/Angular/Vue + Node/PHP/Python/Laravel, MySQL/MongoDB/PostgreSQL, hands-on Azure and AWS. Sent the Full Stack Developer CV; said honestly he has not run production workloads on Azure/AWS (deploys with Git, Docker, Vercel, Render, Supabase). Benefits: meals, US holidays, fixed weekends, medical after probation.",
    activity: [{ date: "Nov 21", text: "Emailed CV (no bounce)" }]
  },
  {
    id: "rezerv-frontend-engineer-2026-11-21",
    company: "Rezerv",
    role: "Frontend Engineer (or Fullstack, Payment Integration)",
    location: "Remote · paid in SGD",
    source: "LinkedIn post you shared (email in post)",
    stage: "Applied",
    appliedOn: "2026-11-21",
    nextAction: "Wait for a reply; only shortlisted candidates are contacted",
    due: "2026-11-28",
    notes: "Booking, payment and studio platform for 1,000+ studios in Southeast Asia. The post asks for Burmese professionals; the email says plainly he is in Lahore (GMT+5) and asks if they consider candidates outside Myanmar. Frontend Engineer CV; Hopn booking apps, Boolmind dashboards, Stripe.",
    activity: [{ date: "Nov 21", text: "Emailed CV (no bounce)" }]
  },
  {
    id: "collabify-senior-full-stack-2026-11-21",
    company: "Collabify",
    role: "Senior Full-Stack Engineer (contract, 4–5 months)",
    location: "Remote · worldwide",
    source: "Hacker News Who is Hiring (Nov 2026) → Google Form",
    stage: "Applied",
    appliedOn: "2026-11-21",
    compensation: "USD 3,000–5,000/month by milestone (their range)",
    link: "https://forms.gle/yJAabKvLKtJmfz21A",
    due: "2026-11-28",
    nextAction: "Wait for Gabriel (founder) to reply; he says he replies to every application. Expect a paid tenant-isolation exercise next.",
    notes: "Stack TypeScript, React/Next.js, Node.js, PostgreSQL with row-level security; first engineer, 3 h daily overlap. Answered yes to multi-tenant SaaS, full-time 30+ h and USD 3–5k by milestone. Examples given: Hopn (shared backend for passengers, drivers, admins; role-based checks in the backend) and Media X (advertising SaaS). Real problem: the Hopn live-ride trip sheet switching to another passenger, plus the map line/car layering fixes. Said he would add Postgres RLS as a fail-closed guard.",
    activity: [{ date: "Nov 21", text: "Form opened; waiting on your answer to the screening question" }, { date: "Nov 21", text: "Form submitted (confirmation from Gabriel, Collabify)" }]
  },
  {
    id: "jushivara-react-developer-2026-11-21",
    company: "Jushivara Technologies",
    role: "React.js Developer (remote, freelance / project-based)",
    location: "Remote",
    source: "LinkedIn company post, 1 h old, 2 reactions (email in post)",
    stage: "Applied",
    appliedOn: "2026-11-21",
    nextAction: "Wait for a reply; follow up 28 Nov if quiet",
    due: "2026-11-28",
    notes: "Low-competition post (under 1 hour old). Subject 'React Developer' as the post asked; React Developer CV, GitHub, Hopn, Boolmind and repocards as the 2–3 projects.",
    activity: [{ date: "Nov 21", text: "Emailed CV ~08:05 PKT (no bounce)" }]
  },
  {
    id: "matcha-founding-full-stack-2026-11-21",
    company: "Matcha.fm",
    role: "Founding Full-stack Software Engineer",
    location: "Remote · worldwide incl. APAC",
    source: "Hacker News Who is Hiring (Nov 2026) → matcha.fm/apply/fse",
    stage: "Applied",
    appliedOn: "2026-11-21",
    link: "https://matcha.fm/apply/fse",
    nextAction: "Wait for the founder chat invite (30 min chat, then system design)",
    due: "2026-11-28",
    notes: "TypeScript + React, hands-on AI, 0-to-1 building; same salary anywhere, B2B contract OK. Applied with the Full Stack Engineer CV, location 'Lahore, Pakistan (GMT+5), remote via B2B contract'.",
    activity: [{ date: "Nov 21", text: "Form submitted (confirmation shown)" }]
  },
  {
    id: "aklikx-technologies-website-developer",
    company: "Aklikx Technologies",
    role: "Website Developer · Project-based",
    location: "Remote · Pakistan",
    source: "Recruiter LinkedIn post · direct email + LinkedIn InMail",
    stage: "Applied",
    appliedOn: "2026-10-14",
    link: "https://www.linkedin.com/posts/fatimah-tahir-332436239_hiring-webdeveloper-websitedevelopment-share-7515823689305600000-69sj/",
    nextAction: "Wait for Fatimah Tahir or the Aklikx team to discuss project requirements",
    due: "2026-10-21",
    contact: "hrfatimahtahir@gmail.com",
    notes: "Applied directly to the project-based remote Website Developer opening. The latest live-app CV was attached, with clickable GitHub and Repo Cards portfolio links in the email. Fatimah Tahir, Aklikx Technologies' technical recruiter, also received a concise LinkedIn InMail confirming the application.",
    activity: [
      { date: "Oct 14", text: "LinkedIn InMail sent to the recruiter" },
      { date: "Oct 14", text: "Tailored application email sent with CV attached" }
    ]
  },
  {
    id: "constructor-retail-media",
    company: "Constructor",
    role: "Full Stack Engineer: Retail Media",
    location: "Remote · EMEA · applied from Lahore, Pakistan",
    source: "Constructor careers via Remote React",
    stage: "Applied",
    appliedOn: "2026-10-13",
    link: "https://jobs.ashbyhq.com/constructor/815739c5-aba3-4b08-af02-57e0057a46b0",
    nextAction: "Watch for a response from Constructor's Retail Media team",
    due: "2026-10-20",
    notes: "Submitted with the latest live-app CV, LinkedIn profile, and a focused cover letter. The application accurately highlights three years of React, TypeScript, Next.js, React Native, dashboards, real-time features, and production SaaS work, without claiming the role's Python, SQL, cloud, or senior-level requirements.",
    activity: [{ date: "Oct 13", text: "Application submitted and receipt confirmed" }]
  },
  {
    id: "programmer-lab-javascript-developer",
    company: "Programmer Lab",
    role: "JavaScript Developer",
    location: "Lahore, Pakistan · remote post, Lahore-based company",
    source: "Direct email from company LinkedIn post",
    stage: "Applied",
    appliedOn: "2026-10-13",
    link: "https://www.linkedin.com/jobs/view/javascript-developer-at-programmer-lab-pvt-ltd-4475684647",
    nextAction: "Watch for a reply from Programmer Lab's hiring team",
    due: "2026-10-20",
    contact: "careers@programmerlab.co",
    notes: "The formal LinkedIn listing is closed, but the active company contact post explicitly invited CV applications by email. Sent the latest live-app CV and a tailored note connecting Hopn real-time mobile work, React and Next.js delivery, REST integrations, SaaS interfaces, and Playwright and Puppeteer workflows.",
    activity: [{ date: "Oct 13", text: "Tailored application email sent with CV attached" }]
  },
  {
    id: "glitch-devs-frontend-developer",
    company: "Glitch Devs",
    role: "Frontend Developer (React and Next.js)",
    location: "Remote · international applicant from Lahore, Pakistan",
    source: "Glitch Devs careers",
    stage: "Interview",
    appliedOn: "2026-10-12",
    compensation: "USD 1,000/month entered",
    link: "https://glitchdevs.com/jobs/frontend-developer-react-and-next-js-glitch-devs",
    nextAction: "Wait for Glitch Devs to review the completed online assessment",
    due: "2026-10-21",
    notes: "Submitted with the latest live-app CV and a tailored note focused on production React, Next.js, TypeScript, Tailwind, responsive interfaces, Playwright and Puppeteer workflows, and Hopn real-time mobile features. Glitch Devs then invited Huzaifa to a 20-question, 30-minute online test, which he completed on Oct 14.",
    activity: [
      { date: "Oct 14", text: "Online assessment completed" },
      { date: "Oct 14", text: "Shortlisted for the online assessment" },
      { date: "Oct 12", text: "Application submitted and receipt confirmed" }
    ]
  },
  {
    id: "welvaart-react-developer",
    company: "Welvaart",
    role: "React Developer",
    location: "Remote · international applicant from Lahore, Pakistan",
    source: "Welvaart careers",
    stage: "Applied",
    appliedOn: "2026-10-11",
    link: "https://halike.welvaart.io/careers/7/",
    nextAction: "Watch for Welvaart's stated response within 48 business hours",
    due: "2026-10-14",
    notes: "Applied through Welvaart's careers form with the latest live-app CV, Pakistan phone number, LinkedIn profile, and international location. The role lists 7+ years of frontend experience; the submitted CV accurately states three years.",
    activity: [{ date: "Oct 11", text: "Application submitted" }]
  },
  {
    id: "micro1-senior-mobile-developer",
    company: "micro1",
    role: "Senior Mobile Developer",
    location: "Remote · contractor",
    source: "micro1 careers",
    stage: "Interview",
    appliedOn: "2026-10-11",
    compensation: "USD 25/hour entered",
    link: "https://jobs.micro1.ai/post/31dc936e-0f29-441f-baf9-91c2ff9cc7d4",
    nextAction: "Complete the AI interview by Oct 13, 2026, 4:44 AM",
    due: "2026-10-13",
    notes: "Application submitted with the latest CV and GitHub portfolio. micro1 invited Huzaifa to an AI interview covering mobile-development experience, a core mobile language, testing, and debugging complex mobile applications.",
    activity: [
      { date: "Oct 11", text: "Application submitted" },
      { date: "Oct 11", text: "AI interview invitation received" }
    ]
  },
  {
    id: "writesonic",
    company: "Writesonic",
    role: "Senior Software Engineer (Frontend)",
    location: "Remote, India",
    source: "Workable",
    stage: "Applied",
    appliedOn: "2026-09-23",
    compensation: "Current USD 800/month; Expected USD 1,000 to 1,500/month",
    link: "https://jobs.workable.com/view/vkTUY2ArmfYXDGad7UUumc/remote-senior-software-engineer-(-frontend)-in-india-at-writesonic",
    nextAction: "Watch for an acknowledgement; clarify Pakistan remote-work eligibility if asked",
    due: "2026-10-07",
    notes: "Submitted through Workable with the provided CV, tailored frontend examples, and CTC range.",
    activity: [{ date: "Sep 23", text: "Application submitted" }]
  },
  {
    id: "eventmobi",
    company: "EventMobi",
    role: "Front End Engineer",
    location: "Remote · Canada",
    source: "BambooHR",
    stage: "Applied",
    appliedOn: "2026-09-22",
    compensation: "CAD 21,000/year entered",
    nextAction: "Wait for an acknowledgement or recruiter reply",
    due: "2026-10-06",
    notes: "Submitted successfully through the company application.",
    activity: [{ date: "Sep 22", text: "Application submitted" }]
  },
  {
    id: "cryvon",
    company: "CryVon",
    role: "Senior Frontend Developer",
    location: "Remote",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-09-22",
    compensation: "Not shared",
    nextAction: "Follow up if there is no response after 7–10 days",
    due: "2026-10-02",
    contact: "usmanrasheed.dev@gmail.com",
    notes: "CV and a tailored note were emailed directly.",
    activity: [{ date: "Sep 22", text: "Application email sent" }]
  },
  {
    id: "dionix",
    company: "DIONIX AI",
    role: "Frontend Engineer (React / Next.js)",
    location: "Islamabad, Pakistan",
    source: "Company careers page",
    stage: "Applied",
    appliedOn: "2026-09-22",
    compensation: "USD 1,200/month entered",
    nextAction: "Wait for their stated five-business-day review window",
    due: "2026-09-29",
    notes: "Applied with React/Next.js-focused cover letter and CV.",
    activity: [{ date: "Sep 22", text: "Application submitted" }]
  },
  {
    id: "turing",
    company: "Turing Technologies",
    role: "Frontend Developer (React / Next)",
    location: "Islamabad / Remote",
    source: "Google Form",
    stage: "Draft",
    appliedOn: "2026-09-22",
    compensation: "PKR 180,000/month entered",
    nextAction: "Attach CV PDF, then submit the prepared form",
    contact: "Google Form",
    notes: "All fields prepared as Lahore-based. CV upload remains pending.",
    activity: [{ date: "Sep 22", text: "Draft prepared" }]
  },
  {
    id: "cauders",
    company: "Cauders",
    role: "Frontend Developer",
    location: "Lahore, Pakistan",
    source: "Company careers page",
    stage: "Closed",
    appliedOn: "2026-09-22",
    nextAction: "Revisit only if the employer repairs the application page",
    notes: "Submission returned an unexpected server error; no application was sent.",
    activity: [{ date: "Sep 22", text: "Application blocked by server error" }]
  },
  {
    id: "codenzy",
    company: "Codenzy",
    role: "React Developer (TypeScript)",
    location: "Lahore, Pakistan",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-01",
    nextAction: "Follow up if there is no response after 7–10 days",
    due: "2026-10-11",
    contact: "hr@codenzy.com",
    link: "https://www.linkedin.com/jobs/view/4433637238/",
    notes: "Tailored React and Next.js application emailed with CV attached and clickable GitHub and LinkedIn profile links.",
    activity: [{ date: "Oct 1", text: "Application email sent" }]
  },
  {
    id: "corvids-lab",
    company: "Corvids Lab",
    role: "Frontend Developer (React / Next.js)",
    location: "Lahore, Pakistan · Remote-friendly",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-01",
    nextAction: "Follow up if there is no response after 7–10 days",
    due: "2026-10-11",
    contact: "careers@corvidslab.com",
    link: "https://corvidslab.com/career/",
    notes: "Tailored frontend application emailed with CV attached and clickable GitHub and LinkedIn profile links.",
    activity: [{ date: "Oct 1", text: "Application email sent" }]
  },
  {
    id: "carenexon",
    company: "Carenexon",
    role: "Frontend Developer",
    location: "Lahore, Pakistan",
    source: "Company careers form",
    stage: "Closed",
    appliedOn: "2026-10-01",
    nextAction: "Revisit only if the employer repairs its careers form",
    link: "https://www.carenexon.com/careers/apply?position=Frontend%20Developer",
    notes: "The completed form returned “Failed to send email. Please try again.” No application was sent.",
    activity: [{ date: "Oct 1", text: "Application blocked by company form error" }]
  },
  {
    id: "qto-dev",
    company: "QTO Dev",
    role: "Senior Frontend Engineer",
    location: "Pakistan · Remote-friendly",
    source: "Company careers page",
    stage: "Applied",
    appliedOn: "2026-10-01",
    nextAction: "Watch for an acknowledgement or recruiter reply",
    due: "2026-10-08",
    link: "https://qtodev.com/careers",
    notes: "Submitted directly for the React, Next.js, TypeScript and Tailwind-focused role.",
    activity: [{ date: "Oct 1", text: "Application submitted" }]
  },
  {
    id: "trendbricks",
    company: "TrendBricks",
    role: "Frontend Engineer",
    location: "Islamabad / Remote",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-01",
    nextAction: "Follow up if there is no response after 7–10 days",
    due: "2026-10-11",
    contact: "mawais31@gmail.com",
    link: "https://www.trendbricks.com/careers.html",
    notes: "Tailored application email sent with CV attached and clickable GitHub and LinkedIn profile links.",
    activity: [{ date: "Oct 1", text: "Application email sent" }]
  },
  {
    id: "wedx",
    company: "WedX",
    role: "Frontend Developer",
    location: "Remote / Karachi, Pakistan",
    source: "Company careers page",
    stage: "Applied",
    appliedOn: "2026-10-01",
    nextAction: "Watch for an acknowledgement or recruiter reply",
    due: "2026-10-08",
    link: "https://wedx.pk/careers",
    notes: "Submitted through WedX's Tech recruitment form using the React, Next.js, Tailwind and frontend experience profile.",
    activity: [{ date: "Oct 1", text: "Application submitted" }]
  },
  {
    id: "tbox-solutionz",
    company: "TBox Solutionz",
    role: "Mobile Engineer (React Native)",
    location: "Remote / Lahore, Pakistan",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-01",
    nextAction: "Watch for their stated 48-hour response window",
    due: "2026-10-03",
    contact: "careers@tboxsolutionz.com",
    link: "https://tboxsolutionz.com/careers.html",
    notes: "Tailored Mobile Engineer application emailed with CV, GitHub profile and LinkedIn profile links.",
    activity: [{ date: "Oct 1", text: "Application email sent" }]
  },
  {
    id: "wordbitx",
    company: "WordbitX",
    role: "Next.js / React Engineer",
    location: "Lahore, Pakistan · Remote inside Pakistan",
    source: "Company careers page",
    stage: "Applied",
    appliedOn: "2026-10-01",
    nextAction: "Watch for their stated one-business-day response window",
    due: "2026-10-02",
    contact: "info@wordbitxtech.com / WhatsApp",
    link: "https://www.wordbitxtech.com/contact?intent=job&role=nextjs-engineer",
    notes: "Submitted via the job form with GitHub profile and immediate availability, then followed up through the company WhatsApp channel.",
    activity: [{ date: "Oct 1", text: "Application submitted and WhatsApp follow-up sent" }]
  },
  {
    id: "grayphite",
    company: "Grayphite",
    role: "React Native Developer",
    location: "Johar Town, Lahore, Pakistan",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-01",
    nextAction: "Watch for an acknowledgement or recruiter reply",
    due: "2026-10-08",
    contact: "careers@grayphite.com",
    notes: "Tailored React Native application emailed with CV, GitHub profile, LinkedIn profile, and immediate availability.",
    activity: [{ date: "Oct 1", text: "Application email sent" }]
  },
  {
    id: "newry-global",
    company: "Newry Global",
    role: "General application · Creative Technologist interest",
    location: "Remote-friendly",
    source: "Company careers page",
    stage: "Applied",
    appliedOn: "2026-10-06",
    nextAction: "Wait for a reply from the Newry team",
    due: "2026-10-13",
    link: "https://newryglobal.com/careers",
    notes: "Submitted through Newry's Join route. The note highlighted React, Next.js, React Native, automation workflows, Repo-cards, and the GitHub profile.",
    activity: [{ date: "Oct 6", text: "General application message sent" }]
  },
  {
    id: "semexsoft",
    company: "Semexsoft",
    role: "Frontend Developer · Next.js",
    location: "Remote · Pakistan",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-06",
    compensation: "Previous USD 800/month; Expected PKR 280,000 to 420,000/month",
    nextAction: "Follow up if there is no response after 7–10 days",
    due: "2026-10-13",
    contact: "careers@semexsoft.com",
    link: "https://pk.linkedin.com/jobs/view/frontend-developer-next-js-%2B-ai-native-at-semexsoft-4461865043",
    notes: "Tailored Next.js and AI-assisted-development application emailed with CV attached and embedded Repo-cards and GitHub profile links.",
    activity: [{ date: "Oct 6", text: "Application email sent" }]
  },
  {
    id: "digixvalley",
    company: "Digixvalley",
    role: "Associate Frontend React Developer",
    location: "Lahore, Pakistan",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-06",
    nextAction: "Follow up if there is no response after 7–10 days",
    due: "2026-10-16",
    contact: "info@digixvalley.com",
    link: "https://digixvalley.com/careers/",
    notes: "Tailored React application emailed with the CV attached and an embedded GitHub profile link.",
    activity: [{ date: "Oct 6", text: "Application email sent" }]
  },
  {
    id: "ignisynclab",
    company: "Ignisync Lab",
    role: "Frontend Developer · Contract",
    location: "Remote",
    source: "Direct email + recruiter message",
    stage: "Applied",
    appliedOn: "2026-10-06",
    compensation: "N400,000 fixed, milestone based contract · N30,000 paid assessment",
    nextAction: "Wait for shortlist or paid assessment details",
    due: "2026-10-13",
    contact: "contact@ignisynclab.com",
    link: "https://www.linkedin.com/company/ignisynclab/",
    notes: "Tailored contract application sent with CV, embedded GitHub link, immediate availability, and a design-system-first approach to the supplied Figma work. Ali Imran, the recruiter who shared the opening, was also messaged on LinkedIn.",
    activity: [{ date: "Oct 6", text: "Application email and recruiter message sent" }]
  },
  {
    id: "intellicore-tech",
    company: "IntelliCore Tech",
    role: "Front End Engineer",
    location: "Lahore, Pakistan · Hybrid",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-06",
    compensation: "USD 700 to 1,000 per month",
    nextAction: "Wait for an acknowledgement or interview invitation",
    due: "2026-10-13",
    contact: "hiring@intellicore.tech",
    link: "https://intellicore.tech/careers",
    notes: "Honest tailored application emailed with CV, embedded GitHub profile link, immediate availability, EST schedule flexibility, three years of production frontend and mobile experience, and automated browser testing experience with Playwright and Puppeteer.",
    activity: [{ date: "Oct 6", text: "Application email sent" }]
  },
  {
    id: "codeit-devs",
    company: "CodeIT Devs",
    role: "Frontend Developer",
    location: "Remote · Pakistan",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-07",
    nextAction: "Wait for an acknowledgement or interview invitation",
    due: "2026-10-14",
    contact: "info@codeitdevs.com",
    link: "https://www.codeitdevs.com/",
    notes: "Tailored application emailed with the CV attached and an embedded GitHub profile link. It highlighted React, Next.js, React Native, SaaS dashboards, API integrations, realtime features, and AI-assisted development workflows.",
    activity: [{ date: "Oct 7", text: "Application email sent" }]
  },
  {
    id: "devmine",
    company: "Devmine",
    role: "Front End Developer",
    location: "Garden Town, Lahore, Pakistan · Onsite",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-07",
    nextAction: "Wait for an acknowledgement or interview invitation",
    due: "2026-10-14",
    contact: "talent@devmine.co",
    link: "https://pk.linkedin.com/company/devmine",
    notes: "Tailored application emailed with the CV attached and an embedded GitHub profile link. It focused on React, Next.js, React Native, responsive SaaS dashboards, API integrations, realtime features, and maintainable state management.",
    activity: [{ date: "Oct 7", text: "Application email sent" }]
  },
  {
    id: "goodtogo-frontend",
    company: "Good To Go",
    role: "Frontend Developer",
    location: "DHA Phase 6, Lahore, Pakistan · Onsite",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-07",
    nextAction: "Wait for an acknowledgement or interview invitation",
    due: "2026-10-14",
    contact: "fahad.goodtogo@gmail.com",
    link: "https://www.linkedin.com/posts/asimahmood_hiring-frontenddeveloper-reactjs-activity-7501634395859025921-xsem",
    notes: "Tailored application emailed with the CV attached and embedded GitHub and LinkedIn profile links. It highlighted three years of React, Next.js, JavaScript, TypeScript and React Native delivery, including SaaS dashboards, APIs, realtime features and map-based workflows.",
    activity: [{ date: "Oct 7", text: "Application email sent" }]
  },
  {
    id: "entropy-and-co",
    company: "Entropy And Co",
    role: "Senior Frontend Developer",
    location: "Lahore, Pakistan · Onsite",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-07",
    nextAction: "Wait for an acknowledgement or interview invitation",
    due: "2026-10-14",
    contact: "hassan@entropyand.co",
    link: "https://www.linkedin.com/in/shaheerkhawaja/",
    notes: "Tailored application emailed with the CV attached and an embedded GitHub profile link. It focused on three years of React, Next.js, JavaScript, TypeScript and React Native delivery, production SaaS work, AI assisted development workflows, and ownership through release.",
    activity: [{ date: "Oct 7", text: "Application email sent" }]
  },
  {
    id: "siliconnexus",
    company: "SiliconNexus",
    role: "Frontend Developer (React.js + Next.js)",
    location: "Lahore, Pakistan",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-07",
    nextAction: "Fill their Frontend pre-screener form, then reply ACK in the Oct 7 thread (they asked for this after each application)",
    due: "2026-11-16",
    contact: "careers@silicon-nexus.com",
    link: "https://pk.linkedin.com/jobs/view/frontend-react-js-%2B-next-js-developer-at-siliconnexus-4455863391",
    notes: "Tailored application emailed with the CV attached and embedded GitHub and LinkedIn profile links. It matched React, Next.js, TypeScript, Tailwind CSS, Redux Toolkit, Context API, TanStack Query, and API integration experience to the role.",
    activity: [
      { date: "Oct 7", text: "Application email sent" },
      { date: "Oct 7", text: "HR replied the same day with a pre-screening form and asked for an ACK reply" },
      { date: "Nov 14", text: "New hiring post seen (Frontend and React Native roles); the pre-screener is still not filled" }
    ]
  },
  {
    id: "eco-green-developers",
    company: "Eco Green Developers",
    role: "React/Next.js Frontend Developer",
    location: "Lahore, Pakistan",
    source: "Company careers form",
    stage: "Closed",
    appliedOn: "2026-10-07",
    nextAction: "Revisit only if the employer repairs the application form",
    link: "https://eco-greendevelopers.com/careers/application-form",
    notes: "The application was completed with the CV, GitHub profile and tailored note, but the form returned “Origin is not allowed.” No application was submitted.",
    activity: [{ date: "Oct 7", text: "Application blocked by company form error" }]
  },
  {
    id: "xws-solution",
    company: "XWS Solution",
    role: "Frontend Developer",
    location: "Remote · Pakistan",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-10-07",
    nextAction: "Wait for an acknowledgement or interview invitation",
    due: "2026-10-14",
    contact: "mnaveed2862@gmail.com",
    link: "https://xws.digital/career",
    notes: "Tailored remote application emailed with the CV attached and embedded GitHub and LinkedIn profile links. It matched React, Next.js, TypeScript, Tailwind CSS, state management, mobile delivery and AI-assisted development workflows to the role.",
    activity: [{ date: "Oct 7", text: "Application email sent" }]
  },
  {
    id: "parallax-labs",
    company: "Parallax Labs",
    role: "Frontend Developer",
    location: "Remote · project-based",
    source: "Company careers form",
    stage: "Applied",
    appliedOn: "2026-10-10",
    compensation: "USD 1,000 to 1,500 per month",
    nextAction: "Wait for an acknowledgement or interview invitation",
    due: "2026-10-17",
    contact: "careers@parallaxlab.site",
    link: "https://www.parallaxlab.site/careers",
    notes: "Submitted through the company careers form for the Frontend Developer opening with the CV attached, Lahore location, LinkedIn profile, and the stated salary range.",
    activity: [{ date: "Oct 10", text: "Application submitted" }]
  },
  {
    id: "devsinc-frontend",
    company: "Devsinc",
    role: "Software Engineer – Frontend",
    location: "Lahore, Pakistan",
    source: "Workable careers page",
    stage: "Applied",
    appliedOn: "2026-11-11",
    link: "https://apply.workable.com/devsinc-17/j/2A641AD47B/apply/",
    nextAction: "Wait for a reply from the hiring team",
    due: "2026-11-18",
    notes: "Submitted in Chrome with the Software Engineer CV; Workable sent a 'Thanks for applying' email the same evening.",
    activity: [
      {
        date: "Nov 11",
        text: "Application submitted; Workable confirmation email received"
      }
    ]
  },
  {
    id: "devsinc-nodejs",
    company: "Devsinc",
    role: "Senior Software Engineer – Node.js",
    location: "Lahore, Pakistan",
    source: "Workable careers page",
    stage: "Applied",
    appliedOn: "2026-11-11",
    link: "https://apply.workable.com/devsinc-17/j/20520C8A7E/apply/",
    nextAction: "Wait for a reply from the hiring team",
    due: "2026-11-18",
    notes: "Submitted in Chrome with the Software Engineer CV; Workable sent a 'Thanks for applying' email the same evening.",
    activity: [
      {
        date: "Nov 11",
        text: "Application submitted; Workable confirmation email received"
      }
    ]
  },
  {
    id: "creative-chaos-react-native",
    company: "Creative Chaos",
    role: "Software Engineer – React Native",
    location: "Remote · Pakistan",
    source: "Workable careers page",
    stage: "Applied",
    appliedOn: "2026-11-11",
    link: "https://apply.workable.com/creativechaos/j/B08909851F/apply/",
    nextAction: "Wait for a reply from the hiring team",
    due: "2026-11-18",
    notes: "Submitted in Chrome with the Software Engineer CV; Workable sent a 'Thanks for applying' email the same evening.",
    activity: [
      {
        date: "Nov 11",
        text: "Application submitted; Workable confirmation email received"
      }
    ]
  },
  {
    id: "pavago-ai-automation-specialist",
    company: "Pavago",
    role: "AI Automation Specialist",
    location: "Remote · Pakistan · US hours",
    source: "Workable careers page",
    stage: "Applied",
    appliedOn: "2026-11-11",
    link: "https://apply.workable.com/pavago/j/0451C10630/apply/",
    nextAction: "Wait for a reply from the hiring team",
    due: "2026-11-18",
    notes: "Submitted in Chrome with the Software Engineer CV; Workable sent a 'Thanks for applying' email the same evening.",
    activity: [
      {
        date: "Nov 11",
        text: "Application submitted; Workable confirmation email received"
      }
    ]
  },
  {
    id: "pavago-ai-engineer",
    company: "Pavago",
    role: "AI Engineer",
    location: "Remote · Pakistan · US hours",
    source: "Workable careers page",
    stage: "Applied",
    appliedOn: "2026-11-11",
    link: "https://apply.workable.com/pavago/j/4ABDEC0BF1/apply/",
    nextAction: "Wait for a reply from the hiring team",
    due: "2026-11-18",
    notes: "Submitted in Chrome with the Software Engineer CV; Workable sent a 'Thanks for applying' email the same evening.",
    activity: [
      {
        date: "Nov 11",
        text: "Application submitted; Workable confirmation email received"
      }
    ]
  },
  {
    id: "proskillshr-app-developer-ai-automation",
    company: "PROSkillsHR (for a mental-health client)",
    role: "App Developer & AI Automation Specialist",
    location: "Remote · international client",
    source: "Recruiter post · direct email",
    stage: "Applied",
    appliedOn: "2026-11-11",
    nextAction: "Wait for the paid task or a call",
    due: "2026-11-18",
    contact: "careers@proskillshr.com",
    notes: "Tailored email sent from Gmail with the Software Engineer CV attached, covering Hopn React Native apps, Boolmind AI SaaS and agents, n8n and LLM APIs, and privacy-first handling of personal data.",
    activity: [
      {
        date: "Nov 11",
        text: "Application email sent with CV"
      }
    ]
  },
  {
    id: "awisee-frontend-nextjs",
    company: "AWISEE",
    role: "Frontend Developer (Next.js)",
    location: "Remote",
    source: "X post · Zoho Recruit form",
    stage: "Applied",
    appliedOn: "2026-11-12",
    compensation: "USD 1,500/month entered",
    nextAction: "Wait for a reply",
    due: "2026-11-19",
    notes: "Zoho application filled with the Software Engineer CV and LinkedIn; Huzaifa completed the CAPTCHA and submitted it himself.",
    activity: [
      {
        date: "Nov 12",
        text: "Application submitted"
      }
    ]
  },
  {
    id: "brilliant-boss-full-stack-riyadh",
    company: "Brilliant Boss HR Consultancy",
    role: "Full Stack Developer (Laravel, NestJS, Next.js)",
    location: "Riyadh, Saudi Arabia · relocation",
    source: "Recruiter post · direct email",
    stage: "Awaiting reply",
    appliedOn: "2026-11-12",
    compensation: "SAR 4,000–6,000/month (their range)",
    nextAction: "Proceed only if the employer pays the recruitment fee; otherwise drop it",
    due: "2026-11-19",
    contact: "marketing.bbhrc@gmail.com",
    notes: "Applied by email with the Software Engineer CV, honest about 3.5 years and limited Laravel. The agency replied asking for a recruitment service charge of one month's gross salary paid by the candidate; the reply answered every question, said 'can consider SAR 4,000–6,000', asked what the package covers, and declined the fee (Saudi law puts recruitment costs on the employer).",
    activity: [
      {
        date: "Nov 12",
        text: "Reply sent declining the candidate-paid recruitment fee"
      },
      {
        date: "Nov 12",
        text: "Agency asked for a one-month-salary service charge"
      },
      {
        date: "Nov 12",
        text: "Application email sent with CV"
      }
    ]
  },
  {
    id: "anushay-meer-part-time-developer",
    company: "Anushay Meer (hiring post)",
    role: "Part-Time Developer (project-based, remote)",
    location: "Remote",
    source: "LinkedIn post · direct email",
    stage: "Applied",
    appliedOn: "2026-11-12",
    nextAction: "Send the LinkedIn DM if not done yet; wait for a reply",
    due: "2026-11-19",
    contact: "anushaymeer99@gmail.com",
    notes: "Emailed with the Software Engineer CV and portfolio links. The post listed a 'gamil.com' address (a look-alike domain that accepts mail), so the email went to the gmail.com address with a P.S. explaining why.",
    activity: [
      {
        date: "Nov 12",
        text: "Application email sent with CV"
      }
    ]
  },
  {
    id: "derby-digital-product-designer-react",
    company: "Derby Digital",
    role: "Product Designer / React Developer (DerbyFlow)",
    location: "Remote · Pakistan",
    source: "LinkedIn post · direct email",
    stage: "Applied",
    appliedOn: "2026-11-12",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    contact: "jahan@derbydigital.us",
    notes: "Emailed with the Software Engineer CV: Brokr bookings, Boolmind AI SaaS, Hopn apps, small-business client work, AI-assisted workflow (Claude Code, repocards).",
    activity: [
      {
        date: "Nov 12",
        text: "Application email sent with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "wizdaa-senior-react-native-react-pk",
    company: "Wizdaa",
    role: "Senior React Native & React Engineer PK",
    location: "Remote · Pakistan",
    source: "Recruitee careers page",
    stage: "Rejected",
    appliedOn: "2026-11-12",
    compensation: "USD 1,500/month entered",
    link: "https://wizdaa.recruitee.com/o/senior-react-native-react-engineer-pk-1",
    nextAction: "None: they chose other candidates",
    due: "2026-11-19",
    notes: "Answered honestly: 3.5 years total, React Native about 1 year, React 3 years, no GraphQL or TDD.",
    activity: [
      {
        date: "Nov 12",
        text: "Application submitted with the Software Engineer CV"
      },
      {
        date: "Nov 16",
        text: "Rejected by email: they moved forward with other candidates"
      }
    ]
  },
  {
    id: "remotepeople-full-stack-apac",
    company: "Remote People",
    role: "Full Stack Engineer (APAC)",
    location: "Remote · APAC",
    source: "Greenhouse (found via FrontendEngineers.com)",
    stage: "Applied",
    appliedOn: "2026-11-12",
    compensation: "RMB 130,000/year entered (about USD 18,000)",
    link: "https://job-boards.eu.greenhouse.io/remotepeople/jobs/5011829101",
    nextAction: "Wait for a reply",
    due: "2026-11-19",
    notes: "CV pasted as text because the file upload failed. Stated Python about 1 year for scripting and no Java.",
    activity: [
      {
        date: "Nov 12",
        text: "Application submitted with the Software Engineer CV"
      }
    ]
  },
  {
    id: "startale-senior-frontend",
    company: "Startale",
    role: "Senior Frontend Engineer",
    location: "Remote · Asia",
    source: "Greenhouse (found via FrontendEngineers.com)",
    stage: "Applied",
    appliedOn: "2026-11-12",
    compensation: "USD 18,000/year entered (negotiable)",
    link: "https://job-boards.greenhouse.io/startale/jobs/5026706008",
    nextAction: "Wait for a reply",
    due: "2026-11-19",
    notes: "CV pasted as text. Noted no web3 experience yet; 3 years + selected.",
    activity: [
      {
        date: "Nov 12",
        text: "Application submitted with the Software Engineer CV"
      }
    ]
  },
  {
    id: "quirkybit-frontend-react",
    company: "QuirkyBit",
    role: "Frontend Developer (React)",
    location: "Lahore, Pakistan",
    source: "QuirkyBit careers form (found via FrontendEngineers.com)",
    stage: "Applied",
    appliedOn: "2026-11-12",
    link: "https://www.quirkybit.io/careers/apply?id=frontend-developer-react",
    nextAction: "Wait for a reply",
    due: "2026-11-19",
    notes: "Cover letter honest about no D3 or WebGL depth; CV attached.",
    activity: [
      {
        date: "Nov 12",
        text: "Application submitted with the Software Engineer CV"
      }
    ]
  },
  {
    id: "mintlayer-frontend-mws-console",
    company: "Mintlayer",
    role: "Frontend Engineer (React/TS) – MWS Console",
    location: "Remote or Abu Dhabi",
    source: "Mintlayer careers form (found via FrontendEngineers.com)",
    stage: "Applied",
    appliedOn: "2026-11-12",
    link: "https://www.mintlayer.com/career/frontend-engineer-react-ts---mws-console/",
    nextAction: "Wait for a reply",
    due: "2026-11-19",
    notes: "Stated 3.5 years against their 4+ and no web3 yet. They reply within 2–3 weeks.",
    activity: [
      {
        date: "Nov 12",
        text: "Application submitted with the Software Engineer CV"
      }
    ]
  },
  {
    id: "huzzle-frontend-engineer",
    company: "Huzzle",
    role: "Frontend Engineer",
    location: "Remote · Pakistan",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "USD 1,500/month (planned)",
    link: "https://apply.workable.com/huzzle/j/0FEAC9B744/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "huzzle-full-stack-developer",
    company: "Huzzle",
    role: "Full-stack Developer",
    location: "Remote · Pakistan",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "USD 1,500/month (planned)",
    link: "https://apply.workable.com/huzzle/j/CD16BBB82C/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "huzzle-full-stack-python-react-ai",
    company: "Huzzle",
    role: "Full-Stack Developer (Python, React, AI)",
    location: "Remote · Pakistan",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "PKR 420,000/month (planned)",
    link: "https://apply.workable.com/huzzle/j/E950529CC8/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "pavago-full-stack-nextjs-python",
    company: "Pavago",
    role: "Full-Stack Developer – Next.js & Python",
    location: "Remote · Pakistan · US hours",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "USD 1,500/month (planned)",
    link: "https://apply.workable.com/pavago/j/A2AE27B5CA/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "pavago-ai-product-engineer",
    company: "Pavago",
    role: "AI Product Engineer (Full Stack)",
    location: "Remote · Pakistan · US hours",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "USD 1,500/month (planned)",
    link: "https://apply.workable.com/pavago/j/F280D10F6F/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "pavago-full-stack-developer-app-router",
    company: "Pavago",
    role: "Full-Stack Developer (Next.js App Router, Postgres)",
    location: "Remote · Pakistan · US hours",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "USD 1,500/month (planned)",
    link: "https://apply.workable.com/pavago/j/3DDACF04AF/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "creative-chaos-senior-react",
    company: "Creative Chaos",
    role: "Senior Software Engineer – React",
    location: "Remote · Pakistan",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "PKR 250,000/month (planned)",
    link: "https://apply.workable.com/creativechaos/j/AAD5AB52B8/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "creative-chaos-full-stack-developer",
    company: "Creative Chaos",
    role: "Full Stack Developer",
    location: "Remote · Pakistan",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "PKR 250,000/month (planned)",
    link: "https://apply.workable.com/creativechaos/j/2D0FAD9D9A/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "creative-chaos-senior-node-react",
    company: "Creative Chaos",
    role: "Senior Software Engineer – Node + React",
    location: "Remote · Pakistan",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "PKR 250,000/month (planned)",
    link: "https://apply.workable.com/creativechaos/j/7398AAB742/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "creative-chaos-software-engineer-react",
    company: "Creative Chaos",
    role: "Software Engineer – React",
    location: "Remote · Pakistan",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "PKR 250,000/month (planned)",
    link: "https://apply.workable.com/creativechaos/j/D3FF3CD9DB/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "creative-chaos-full-stack-node-python-react",
    company: "Creative Chaos",
    role: "Full Stack Engineer (Node/Python and React)",
    location: "Remote · Pakistan",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "PKR 250,000/month (planned)",
    link: "https://apply.workable.com/creativechaos/j/5CFC3C7A9D/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "creative-chaos-full-stack-python-react",
    company: "Creative Chaos",
    role: "Full Stack Engineer – Python + React",
    location: "Remote · Pakistan",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "PKR 250,000/month (planned)",
    link: "https://apply.workable.com/creativechaos/j/CF255B7989/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "pavago-full-stack-ai-developer",
    company: "Pavago",
    role: "Full Stack AI Developer",
    location: "Remote · Pakistan · US hours",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "USD 1,500/month (planned)",
    link: "https://apply.workable.com/pavago/j/4E1D88E8BB/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "pavago-full-stack-developer-ai-assistant",
    company: "Pavago",
    role: "Full-Stack Developer (AI assistant for home-service businesses)",
    location: "Remote · Pakistan · US hours",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "USD 1,500/month (planned)",
    link: "https://apply.workable.com/pavago/j/B27DE28C51/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "pavago-senior-full-stack-developer",
    company: "Pavago",
    role: "Senior Full Stack Developer (React, Node.js, TypeScript)",
    location: "Remote · Pakistan · US hours",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "USD 1,500/month (planned)",
    link: "https://apply.workable.com/pavago/j/06FB8DFD7B/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "motive-general-application-pakistan",
    company: "Motive",
    role: "General application – Engineering (Remote, Pakistan)",
    location: "Remote · Pakistan",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    link: "https://job-boards.greenhouse.io/gomotive/jobs/5476318002",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "Answers prepared from the CV; submit in Chrome because the in-app browser cannot pass Workable's Cloudflare check.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "tether-frontend-software-engineer",
    company: "Tether",
    role: "Frontend Software Engineer (100% remote, worldwide)",
    location: "Remote · worldwide",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "USD 18,000/year (planned)",
    link: "https://tether.recruitee.com/o/frontend-software-engineer-100-remote-worldwide/c/new",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "The form forbids AI-written answers, so the essay questions must be written by Huzaifa himself; the factual fields are prepared.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "tether-frontend-desktop-engineer",
    company: "Tether",
    role: "Frontend Desktop Engineer (100% remote, worldwide)",
    location: "Remote · worldwide",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "USD 18,000/year (planned)",
    link: "https://tether.recruitee.com/o/frontend-desktop-engineer-100-remote-worldwide/c/new",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "The form forbids AI-written answers, so the essay questions must be written by Huzaifa himself; the factual fields are prepared.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "tether-mobile-engineer-react-native",
    company: "Tether",
    role: "Mobile Engineer – React Native (100% remote, worldwide)",
    location: "Remote · worldwide",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    compensation: "USD 18,000/year (planned)",
    link: "https://tether.recruitee.com/o/mobile-engineer-react-native-100-remote-worldwide/c/new",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "The form forbids AI-written answers, so the essay questions must be written by Huzaifa himself; the factual fields are prepared.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "canonical-web-frontend-engineer",
    company: "Canonical",
    role: "Web Frontend Engineer – JS, CSS, React, Flutter",
    location: "Remote · worldwide",
    source: "FrontendEngineers.com batch / company careers page",
    stage: "Draft",
    appliedOn: "2026-11-12",
    link: "https://job-boards.greenhouse.io/canonical/jobs/5150422",
    nextAction: "Submit in Chrome with the Software Engineer CV",
    due: "2026-11-13",
    notes: "The form forbids AI-written answers, so the essay questions must be written by Huzaifa himself; the factual fields are prepared.",
    activity: [
      {
        date: "Nov 12",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "riverhouse-technologies-mern-full-stack",
    company: "Riverhouse Technologies",
    role: "Full Stack Developer (MERN Stack)",
    location: "Not stated in the post",
    source: "LinkedIn post · direct email",
    stage: "Applied",
    appliedOn: "2026-11-13",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    contact: "hr@riverhousetechnologies.com",
    notes: "AI product development and MVP studio. Emailed with the Software Engineer CV attached: React front ends of 2 production AI SaaS platforms, Node.js REST APIs and MongoDB data models at Boolmind, scheduled AI agents and LLM integration, Hopn React Native apps, Upwork Top Rated. 3.5 years against their 3–5. No bounce.",
    activity: [
      {
        date: "Nov 13",
        text: "Application email sent with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "lucidya-10x-software-engineer",
    company: "Lucidya",
    role: "10x Software Engineer",
    location: "On-site · Riyadh, Saudi Arabia · relocation",
    source: "LinkedIn post · Workable",
    stage: "Draft",
    appliedOn: "2026-11-13",
    link: "https://apply.workable.com/lucidya/j/5294DA8CF4/apply/",
    nextAction: "Submit in Chrome with the Software Engineer CV and the prepared answers",
    due: "2026-11-14",
    notes: "AI-powered customer experience platform (pre-IPO). Backend-heavy role: Ruby on Rails, Python, PostgreSQL, Elasticsearch, RabbitMQ, Kubernetes. A stretch for a TypeScript/React/Node profile; answers say so honestly. Lucidya's other roles (DevOps, Senior DevOps, DBA, AI Tech Lead) do not fit. The Kopius MATLAB role from the same day was skipped: Latin America only, 10+ years, MATLAB.",
    activity: [
      {
        date: "Nov 13",
        text: "Answers prepared; ready to submit"
      }
    ]
  },
  {
    id: "solulab-react-native-shopify",
    company: "Solulab",
    role: "React Native Developer (Shopify & Mobile Commerce)",
    location: "Remote · 3 PM–12 AM IST (2:30–11:30 PM PKT)",
    source: "LinkedIn post · direct email",
    stage: "Applied",
    appliedOn: "2026-11-13",
    nextAction: "Wait for a reply; read up on the Shopify Storefront API and Checkout Kit before any call",
    due: "2026-11-20",
    contact: "aditii@solulab.co",
    notes: "Emailed with the updated Software Engineer CV (with Claude 101): Hopn React Native apps with Android and iOS builds and releases in 4 months, LenaDena (Expo), Boolmind AI SaaS front ends. Said honestly that he hasn't integrated Shopify APIs yet. 3.5 years against their 2–5. No bounce.",
    activity: [
      {
        date: "Nov 13",
        text: "Application email sent with CV"
      }
    ]
  },
  {
    id: "nessovo-agentic-ai-mobile-application",
    company: "Nessovo Technologies",
    role: "Agentic AI Mobile App Developer (React Native / Expo)",
    location: "Lahore (Johar Town) · on-site",
    source: "LinkedIn company post · direct email (daily scan)",
    stage: "Closed",
    appliedOn: "2026-11-13",
    link: "https://www.linkedin.com/company/nessovo-technologies/",
    nextAction: "None: they already hired someone",
    contact: "hr@nessovo.com",
    notes: "CV tailored to React Native + AI: Hopn apps on both stores in 4 months, Boolmind scheduled AI agents and LLM integration, LenaDena (Expo + Fastify + Supabase), Claude Code and Claude 101. Their post also wants EAS Build/Submit and streaming chat UIs, which the CV does not claim. Sent with GitHub, LenaDena and repocards links.",
    activity: [
      {
        date: "Nov 13",
        text: "Email sent with a CV tailored to the role"
      },
      { date: "Jan 2", text: "They said on WhatsApp that the position is filled" },
    ]
  },
  {
    id: "innovex-ai-junior-full-stack-application",
    company: "Innovex AI",
    role: "Junior Full-Stack Developer (React, Next.js, TypeScript, Node.js, Supabase)",
    location: "UAE company · asked whether remote is possible",
    source: "LinkedIn post · direct email (daily scan)",
    stage: "Applied",
    appliedOn: "2026-11-13",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "CV tailored to Next.js + Supabase full-stack work: the Upwork resume-tailoring app (Next.js, TypeScript, Supabase) and the costing app (Next.js, Node.js, PostgreSQL), LenaDena, 2 production AI SaaS platforms. Framed 3.5 years as owning features from day one.",
    activity: [
      {
        date: "Nov 13",
        text: "Email sent with a CV tailored to the role"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "wondertree-react-native-application",
    company: "WonderTree",
    role: "React Native developer for their new mobile app (no posted role)",
    location: "Pakistan · asked about full-time or contract",
    source: "Funding news (GSMA Innovation Fund grant) · direct email (daily scan)",
    stage: "Applied",
    appliedOn: "2026-11-13",
    link: "https://insideai.news/news/ai-in-business/gsma-innovation-fund-for-impactful-ai/15152/",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    contact: "hello@wondertree.co",
    notes: "Speculative email after their GSMA Innovation Fund for Impactful AI grant, which funds a mobile app for their AR therapy games. CV tailored to shipping React Native apps (Hopn: both stores in 4 months).",
    activity: [
      {
        date: "Nov 13",
        text: "Email sent with a CV tailored to the role"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "icosynth-fullstack-application",
    company: "Icosynth",
    role: "Fullstack Developer (4-day work week)",
    location: "Sri Lanka · asked whether remote from Lahore is possible",
    source: "LinkedIn company post · direct email (daily scan)",
    stage: "Applied",
    appliedOn: "2026-11-13",
    link: "https://www.linkedin.com/company/icosynth/",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    contact: "hireme@icosynth.com",
    notes: "CV tailored to full-stack + AI and automation: Boolmind AI SaaS front ends and Node APIs, scheduled AI agents, LLM integrations, n8n, repocards (about 2,400 npm downloads), Upwork Top Rated.",
    activity: [
      {
        date: "Nov 13",
        text: "Email sent with a CV tailored to the role"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "laam-react-native-application",
    company: "LAAM",
    role: "Software Engineer – React Native",
    location: "Lahore (NASTP) · on-site",
    source: "LAAM careers (PeopleForce) · seed-funded startup",
    stage: "Applied",
    appliedOn: "2026-11-14",
    link: "https://laam.peopleforce.io/careers/v/124675-software-engineer-react-native",
    nextAction: "Wait for a reply",
    due: "2026-11-21",
    notes: "Seed-funded ($5.5M, Jul 2026). React Native CV. Cover letter honest: 3.5 years against their 4+, React Native and React rather than Vue/Nuxt so far.",
    activity: [
      {
        date: "Nov 14",
        text: "Application submitted with a CV tailored to the role"
      }
    ]
  },
  {
    id: "laam-frontend-application",
    company: "LAAM",
    role: "Software Engineer – Frontend",
    location: "Lahore (NASTP) · on-site",
    source: "LAAM careers (PeopleForce)",
    stage: "Draft",
    appliedOn: "2026-11-14",
    link: "https://laam.peopleforce.io/careers/v/137380-software-engineer-frontend",
    nextAction: "Fill the form yourself: the filled copy was lost when the browser restarted (gender is required; only Male/Female)",
    due: "2026-11-15",
    notes: "Everything else is filled with the Frontend CV: Lahore, GCU BS Computer Science 2023, 3 years (whole numbers only), Hopn / React Native Developer, PKR 200,000 current, PKR 250,000 expected, notice 0 days.",
    activity: [
      {
        date: "Nov 14",
        text: "Form filled; waiting for the gender choice"
      },
      {
        date: "Nov 14",
        text: "Filled form lost when the browser restarted; needs filling again"
      }
    ]
  },
  {
    id: "darkthorn-labs-software-engineer",
    company: "Darkthorn Labs",
    role: "Software Engineer (Node.js + React)",
    location: "Lahore · on-site",
    source: "LinkedIn Easy Apply",
    stage: "Applied",
    appliedOn: "2026-11-14",
    compensation: "PKR 250,000/month entered",
    link: "https://www.linkedin.com/jobs/view/4489003621/",
    nextAction: "Wait for a reply",
    due: "2026-11-21",
    notes: "Full-stack CV. Answers: Node.js 2 yrs, React 3, on-site yes, BS yes, expected 250,000 PKR, 8 months of hands-on AI agentic coding.",
    activity: [
      {
        date: "Nov 14",
        text: "Application submitted with a CV tailored to the role"
      }
    ]
  },
  {
    id: "smart-prop-firm-junior-software-engineer",
    company: "Smart Prop Firm",
    role: "Junior Software Engineer",
    location: "Pakistan · remote",
    source: "LinkedIn Easy Apply",
    stage: "Applied",
    appliedOn: "2026-11-14",
    link: "https://www.linkedin.com/jobs/view/4488549816/",
    nextAction: "Wait for a reply",
    due: "2026-11-21",
    notes: "Full-stack CV. Answers: software engineering practices 3 yrs, Next.js 3 yrs.",
    activity: [
      {
        date: "Nov 14",
        text: "Application submitted with a CV tailored to the role"
      }
    ]
  },
  {
    id: "rowanbridge-ai-automation-engineer",
    company: "The Rowanbridge Group",
    role: "AI Automation & No-Code Systems Engineer",
    location: "Remote (UK company, Pakistan eligible)",
    source: "LinkedIn Easy Apply",
    stage: "Applied",
    appliedOn: "2026-11-14",
    link: "https://www.linkedin.com/jobs/view/4488234095/",
    nextAction: "Wait for a reply; brush up on Make, Airtable/Softr and Twilio in case of a call",
    due: "2026-11-21",
    notes: "Builds lead-automation for UK car dealerships with Make/n8n, LLM email parsing and a dashboard. Full-stack CV; answered Yes to Make/n8n experience (n8n).",
    activity: [
      {
        date: "Nov 14",
        text: "Application submitted with a CV tailored to the role"
      }
    ]
  },
  {
    id: "remotefolio-ai-training-full-stack",
    company: "Remotefolio",
    role: "Sr. Full-Stack Software Engineer (AI training, part-time contract)",
    location: "Remote",
    source: "LinkedIn Easy Apply",
    stage: "Applied",
    appliedOn: "2026-11-14",
    compensation: "USD 50–100/hr (their range)",
    link: "https://www.linkedin.com/jobs/view/4488273567/",
    nextAction: "Finish the micro1 application yourself: form, 2 screening questions, then a 30-minute AI interview",
    due: "2026-11-16",
    notes: "Task-based AI-training gig at USD 50–100/hr, not a full-time job. Remotefolio is an aggregator; the real role is micro1's (paid per accepted task, weekly minimum of tasks). Pakistan is eligible.",
    activity: [
      {
        date: "Nov 14",
        text: "Application submitted with a CV tailored to the role"
      },
      {
        date: "Nov 14",
        text: "Remotefolio replied by DM: next step is micro1's application and AI interview"
      }
    ]
  },
  {
    id: "broadstone-full-stack-application",
    company: "Broadstone Technologies",
    role: "Software Engineer (Full Stack), freshers to 3 yrs",
    location: "Lahore · on-site",
    source: "LinkedIn post · Google Form",
    stage: "Draft",
    appliedOn: "2026-11-14",
    link: "https://forms.gle/8yjCJtJQvjH8bewc6",
    nextAction: "Fill the Google Form yourself (needs your CGPA and a CV upload from Drive)",
    due: "2026-11-15",
    notes: "Form: name, contact, email, position = Software Engineer (Full Stack), on-site Lahore yes, university, CGPA, city, graduating year 2023, experience 3-5 years, CV upload.",
    activity: [
      {
        date: "Nov 14",
        text: "Checked the form; needs CGPA and a Drive upload"
      }
    ]
  },
  {
    id: "businessmentor-ai-agents-full-stack",
    company: "BusinessMentor.com",
    role: "Senior Full-Stack Developer, AI Agents (React/TypeScript/Express/Puppeteer)",
    location: "Pakistan · remote",
    source: "LinkedIn Easy Apply",
    stage: "Draft",
    appliedOn: "2026-11-14",
    link: "https://www.linkedin.com/jobs/view/4482768100/",
    nextAction: "Apply only if all 4 conditions in the post are true for you (99% of coding with AI agents, scrapers, external dependencies, solo ownership)",
    due: "2026-11-15",
    notes: "Strong stack match (React, TypeScript, Express, Puppeteer, scrapers: your Crawlee scraper). Not submitted because the post asks applicants to self-certify conditions only you can confirm.",
    activity: [
      {
        date: "Nov 14",
        text: "Shortlisted; waiting for your decision"
      }
    ]
  },
  {
    id: "railway-senior-full-stack-product",
    company: "Railway",
    role: "Senior Full-Stack Engineer – Product",
    location: "Remote · worldwide",
    source: "Hacker News Who is Hiring (Nov 2026) · Ashby",
    stage: "Applied",
    appliedOn: "2026-11-14",
    link: "https://jobs.ashbyhq.com/Railway/6ddcfe47-6cce-469b-ba6d-4f0e83440c9d",
    nextAction: "Wait for a reply",
    due: "2026-11-28",
    notes: "Full-stack CV tailored to the role (TypeScript, Next.js, Node.js, real-time dashboards, repocards first). The 'Why Railway?' answer is honest: no Temporal, GraphQL or Rust in production yet, and 3.5 years for a senior role.",
    activity: [
      {
        date: "Nov 14",
        text: "Application submitted on Railway's Ashby form with a tailored CV"
      }
    ]
  },
  {
    id: "collabify-senior-full-stack-contract",
    company: "Collabify",
    role: "Senior Full-Stack Engineer (backend-heavy), 4–5 month contract",
    location: "Remote · worldwide",
    source: "Hacker News Who is Hiring (Nov 2026) · Google Form",
    stage: "Draft",
    appliedOn: "2026-11-14",
    link: "https://forms.gle/yJAabKvLKtJmfz21A",
    nextAction: "Fill the Google Form yourself if you have personally shipped a multi-tenant SaaS",
    due: "2026-11-16",
    notes: "First engineer; TypeScript, React/Next.js, Node.js, PostgreSQL; tenant isolation with row-level security, several sign-in flows, subdomain client portals, large video uploads. 20–30+ h/week, 3 h daily overlap. Process: short form, live walkthrough of something you built, a paid tenant-isolation exercise.",
    activity: [
      {
        date: "Nov 14",
        text: "Shortlisted; the form asks about your own multi-tenant work"
      }
    ]
  },
  {
    id: "tether-ai-harness-engineer",
    company: "Tether",
    role: "AI Harness Engineer",
    location: "Remote · worldwide",
    source: "Hacker News Who is Hiring (Oct 2026) · Tether careers",
    stage: "Draft",
    appliedOn: "2026-11-14",
    link: "https://tether.recruitee.com/o/ai-harness-engineer-100-remote-worldwide-4",
    nextAction: "Apply yourself in your own words (Tether does not accept AI-written answers)",
    due: "2026-11-17",
    notes: "JavaScript/TypeScript plus hands-on LLM work, agent harnesses, local inference or P2P. Your matches: repocards (a tool for AI coding assistants), AI-Video-Maker (local models on an M1), scheduled AI agents at Boolmind. Still published on Nov 14.",
    activity: [
      {
        date: "Nov 14",
        text: "Shortlisted from Hacker News; left for you to write"
      }
    ]
  },
  {
    id: "trustedtrucks-senior-frontend",
    company: "TrustedTrucks",
    role: "Senior Frontend Developer",
    location: "Remote · EU hours (10:00–19:00 CET)",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-14",
    link: "https://trustedtrucks.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "European freight network on Next.js. Frontend CV tailored to the role (dashboards, map tracking, frontend architecture, Lighthouse 82 to 100). Honest about 3.5 years for a senior role. Hours are 14:00–23:00 in Pakistan.",
    activity: [
      {
        date: "Nov 14",
        text: "Application emailed with a tailored CV"
      },
      {
        date: "Nov 14",
        text: "Bounced: their jobs@ mailbox is full, so it was not delivered"
      },
      {
        date: "Nov 14",
        text: "Resent to their support address with the same CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "decodex-react-developer-remote",
    company: "Decodex Technology & Consulting",
    role: "React.js Developer",
    location: "Remote",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-14",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "React CV tailored to their list (Redux and Context API, REST and third-party integrations, responsive UI, debugging). The post asks for 6 years; the email says honestly that you have 3.5.",
    activity: [
      {
        date: "Nov 14",
        text: "Application emailed with a tailored CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "siliconnexus-react-native-developer",
    company: "SiliconNexus",
    role: "React Native Developer",
    location: "Lahore, Pakistan · on-site",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-14",
    nextAction: "Fill their React Native pre-screener form, then reply ACK in the thread",
    due: "2026-11-18",
    notes: "React Native CV tailored to the role (Hopn's two store-released apps first, LenaDena, Claude Code and repocards for their AI-native ask). Honest that React Native work started in Mar 2026, on top of 3.5 years of React. Separate from the earlier Frontend application.",
    activity: [
      {
        date: "Nov 14",
        text: "Application emailed with a tailored CV"
      },
      {
        date: "Nov 16",
        text: "HR replied with the React Native pre-screening form and asked for an ACK reply"
      }
    ]
  },
  {
    id: "crojungle-ai-developer",
    company: "CroJungle",
    role: "AI Developer",
    location: "Lahore, Pakistan",
    source: "Direct email",
    stage: "Applied",
    appliedOn: "2026-11-09",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Emailed on Nov 9. Logged on Nov 14 when the Vibe Coding post came up again.",
    activity: [
      {
        date: "Nov 9",
        text: "Application email sent"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "crojungle-vibe-coding-developer",
    company: "CroJungle",
    role: "Vibe Coding Developer",
    location: "Johar Town, Lahore · on-site",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-11",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "AI-first role (Cursor, Lovable, Bolt, Replit, prompt-based building). Applied on Nov 11; the same post was shared again on Nov 14, so no second application was sent.",
    activity: [
      {
        date: "Nov 11",
        text: "Application email sent"
      },
      {
        date: "Nov 14",
        text: "Post seen again; not re-sent because the Nov 11 application is still open"
      },
      {
        date: "Nov 14",
        text: "Follow-up sent in the same thread (Claude 101 certificate, offer of a short practical test)"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "enablr-full-stack-typescript-ai",
    company: "Enablr Therapy",
    role: "Full-Stack Engineer (TypeScript, AI)",
    location: "Remote (US hours, 6pm–2am PKT) · Pakistan hub",
    source: "Google Form · then LinkedIn message to recruiter",
    stage: "Applied",
    appliedOn: "2026-11-14",
    link: "https://docs.google.com/forms/d/e/1FAIpQLSdv_A14dNch1PhXY5BcPXtP7yrMrsD3S8t4dY--77JjRu0Xzg/viewform",
    nextAction: "Wait for the recruiter's reply on LinkedIn (shortlisting from Monday); fill the form if it reopens",
    due: "2026-11-25",
    notes: "Therapy platform for schools and clinics; TypeScript, React/Next.js, PostgreSQL, Hasura, GraphQL Codegen, LLM APIs. Contact details, links, the project link and the 'why I fit' answer are already filled in the saved draft.",
    activity: [
      {
        date: "Nov 14",
        text: "Form partly filled and saved as a draft; the rest needs your own answers and a video"
      },
      {
        date: "Nov 19",
        text: "Re-shared post found; the form now says it is no longer accepting responses. Hiring is run by BuildaBox HR (LinkedIn), shortlisting from Monday"
      },
      {
        date: "Nov 19",
        text: "LinkedIn message + Full-Stack Engineer CV sent to the BuildaBox recruiter"
      }
    ]
  },
  {
    id: "third-mile-labs-react-native",
    company: "Third Mile Labs",
    role: "React Native Developer",
    location: "Lahore, Pakistan · on-site",
    source: "Job post · email",
    stage: "Applied",
    appliedOn: "2026-11-15",
    link: "https://thirdmilelabs.com/careers",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Software studio (AI automations, LLM apps, web and mobile). React Native CV tailored to the role, with links to the Hopn passenger and driver apps on both stores.",
    activity: [
      {
        date: "Nov 15",
        text: "Application emailed with a tailored CV and published-app links"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "noustiq-full-stack-developer",
    company: "Noustiq",
    role: "Full Stack Developer",
    location: "Pakistan",
    source: "Job post · email",
    stage: "Applied",
    appliedOn: "2026-11-15",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Enterprise systems, AI agents and business automation. Full-stack CV tailored to the role (dashboards, Node.js APIs on PostgreSQL, scheduled AI agents, n8n and Python automation); portfolio links to GitHub, repocards and AI-Video-Maker.",
    activity: [
      {
        date: "Nov 15",
        text: "Application emailed with a tailored CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "escalo-ai-fullstack-application",
    company: "Escalo AI",
    role: "FullStack Software Engineer",
    location: "Remote · Pakistan",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-16",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Stack match: Next.js, React Native, TypeScript, Node/Fastify, PostgreSQL, Supabase, Stripe. Tailored CV plus the Hopn store links. Honest that AWS servers, Nginx and PM2 are new.",
    activity: [
      {
        date: "Nov 16",
        text: "Application emailed with a tailored CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "curexa-health-full-stack-application",
    company: "Curexa Health (via Crew Edge)",
    role: "Full Stack Developer",
    location: "Lahore (Tricon Tower) · on-site",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-16",
    nextAction: "Wait for a reply",
    due: "2026-11-23",
    notes: "Pharma company. React + TypeScript, Node.js, PostgreSQL; React Native for tablet and mobile is a bonus. Tailored CV plus the Hopn store links. Honest about CI/CD, SSO and testing.",
    activity: [
      {
        date: "Nov 16",
        text: "Application emailed to both addresses in the post"
      }
    ]
  },
  {
    id: "lomi-labs-senior-full-stack-application",
    company: "Lomi Labs",
    role: "Senior Full-Stack Engineer",
    location: "Remote",
    source: "Careers form",
    stage: "Applied",
    appliedOn: "2026-11-16",
    link: "https://lomilabs.ai/careers/senior-full-stack-engineer",
    compensation: "USD 3,000–4,500/month (their range)",
    nextAction: "Watch for a take-home assignment",
    due: "2026-11-23",
    notes: "Agency-style product engineering (Next.js, Node.js, Postgres/Prisma, Docker, GCP/AWS, Terraform, LLM APIs). Note covered Hopn's real-time system; honest about 3.5 years and no AWS/GCP or Terraform yet.",
    activity: [
      {
        date: "Nov 16",
        text: "Applied through the careers form; confirmation email sent"
      }
    ]
  },
  {
    id: "vogent-labs-part-time-full-stack",
    company: "Vogent Labs (client: AI web product)",
    role: "Part-Time Full Stack Developer (React, TypeScript, Firebase)",
    location: "Remote · Pakistan",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-17",
    nextAction: "Wait for a reply",
    due: "2026-11-24",
    notes: "Lead engineer for a live AI product moving from Vue 3 to React and TanStack Start, on Firebase. Sent the Hopn store links as the production app, and about 4–5 hours on most weekdays (20–25 a week) as availability. Honest: no Vue 3, no framework migration, no realtime voice yet.",
    activity: [
      {
        date: "Nov 17",
        text: "Application emailed with a tailored CV and production app links"
      }
    ]
  },
  {
    id: "bisviews-senior-frontend-contract",
    company: "Bisviews",
    role: "Senior Frontend Engineer (contract)",
    location: "Remote",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-17",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Business review platform; audit and extend a React, Next.js and TypeScript codebase (TanStack Query, Zod, Radix, Tailwind). Asked 4+ years; honest about 3.5, no Radix yet and light automated testing.",
    activity: [
      {
        date: "Nov 17",
        text: "Application emailed with a tailored CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "cloutara-website-project",
    company: "Cloutara",
    role: "Website build (freelance project)",
    location: "Remote · Pakistan",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-17",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Gaming influencer marketing agency wants a simple, clean website. Sent the Lighthouse 82 to 100 example, Hopn apps, repocards, GitHub and the CV; offered an approach and timeline once they share the pages.",
    activity: [
      {
        date: "Nov 17",
        text: "Interest emailed with examples of work"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "supabase-ai-tooling-engineer",
    company: "Supabase",
    role: "Software Engineer – AI Tooling",
    location: "Remote · global",
    source: "RemoteOK · Ashby",
    stage: "Applied",
    appliedOn: "2026-11-17",
    link: "https://jobs.ashbyhq.com/supabase/0055f731-cffa-4c74-9c00-8abfa579873d",
    nextAction: "Wait for a reply",
    due: "2026-12-01",
    notes: "Owns the MCP server, agent skills and evals. Stretch: asks 5+ years and eval-framework experience. CV led with repocards (developer tool for AI coding agents). Supabase allows 3 applications per 60 days.",
    activity: [
      {
        date: "Nov 17",
        text: "Application submitted on Ashby with a tailored CV"
      }
    ]
  },
  {
    id: "proto-product-engineer",
    company: "Proto",
    role: "Product Engineer",
    location: "Remote · Pakistan only (Karachi preferred)",
    source: "Manatal careers page",
    stage: "Applied",
    appliedOn: "2026-11-17",
    link: "https://careers-page.com/proto/job/Y673R9WV",
    nextAction: "Wait for a reply",
    due: "2026-11-24",
    notes: "AI agent platform for governments and businesses in emerging markets. React, TypeScript, Node; Python/FastAPI and AWS are gaps (said so in the cover letter).",
    activity: [
      {
        date: "Nov 17",
        text: "Form filled with a tailored CV and cover letter; waiting for your OK on their terms checkbox"
      },
      {
        date: "Nov 17",
        text: "Submitted after your OK on their terms (second try; the first CV upload timed out on their side)"
      }
    ]
  },
  {
    id: "arjun-bhandari-mobile-project",
    company: "Arjun Bhandari (project in Nepal)",
    role: "Mobile App Developer (1–2 month paid project)",
    location: "Kathmandu, Nepal (asked about remote)",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-17",
    nextAction: "Wait for a reply; optional WhatsApp nudge",
    due: "2026-11-21",
    notes: "Flutter, React Native, Android or iOS welcome. Sent a React Native CV and the Hopn store links, and asked whether remote from Lahore works.",
    activity: [
      {
        date: "Nov 17",
        text: "Emailed with a React Native CV"
      }
    ]
  },
  {
    id: "eventmobi-front-end-engineer",
    company: "EventMobi",
    role: "Front End Engineer (remote, contract)",
    location: "Remote · Pakistan focus · EST hours",
    source: "BambooHR careers page",
    stage: "Draft",
    appliedOn: "2026-11-17",
    link: "https://eventmobi.bamboohr.com/careers/458",
    compensation: "CAD 40,000/year asked (their range CAD 40–65k)",
    nextAction: "Send your street address and postal code so the form can be refilled and submitted",
    due: "2026-11-18",
    notes: "Best open fit (3–5 yrs, React/TypeScript, React Query, async-first). Answers ready: EST hours yes, 3+ years yes, AI-assisted development, why a fit.",
    activity: [
      {
        date: "Nov 17",
        text: "Form filled, then lost when the browser pane closed; waiting for the address"
      }
    ]
  },
  {
    id: "us-mobile-product-support-engineer-lahore",
    company: "US Mobile",
    role: "Product Support Engineer",
    location: "Lahore · on-site",
    source: "Instagram post · Lever",
    stage: "Applied",
    appliedOn: "2026-11-17",
    link: "https://jobs.lever.co/USMobile/802d525d-ba2c-4ed8-8078-e78dba727536",
    compensation: "PKR 150,000–300,000/month (their range)",
    nextAction: "Wait for a reply",
    due: "2026-11-24",
    notes: "US mobile carrier with a Lahore office. Customer support role (chat, phone, email) with decision authority, not engineering. Support-focused CV: client communication, fixing production issues, AI tools.",
    activity: [
      {
        date: "Nov 17",
        text: "Application submitted on Lever"
      }
    ]
  },
  {
    id: "aurix-ai-full-stack-intern",
    company: "Aurix Tech",
    role: "AI Full-Stack Development Intern (also asked about Frontend Developer 3–6 yrs)",
    location: "Faisal Town, Lahore · on-site",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-17",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Internship; email says honestly you have 3.5 years and asks to be considered for their Frontend Developer (3–6 yrs) role too. You applied for Frontend Developer at Aurix in April 2026 (no reply). CV named for the role.",
    activity: [
      {
        date: "Apr 17",
        text: "Earlier application for Frontend Developer emailed"
      },
      {
        date: "Nov 17",
        text: "Applied for the AI Full-Stack Development Intern role by email"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "aurix-frontend-developer-2026-11-17",
    company: "Aurix Tech",
    role: "Frontend Developer (3–6 years)",
    location: "Lahore · on-site",
    source: "LinkedIn job ad · email",
    stage: "Applied",
    appliedOn: "2026-11-17",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "React, Next.js, Node.js, TypeScript, Tailwind; global projects. Frontend CV named for the role. Sent the same morning as the intern application, which it mentions.",
    activity: [
      {
        date: "Nov 17",
        text: "Application emailed to the address in the job ad"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "xeven-frontend-engineer-react-2026-11-17",
    company: "Xeven Solutions",
    role: "Frontend Engineer (React)",
    location: "Johar Town, Lahore · on-site or remote",
    source: "Company careers page · email",
    stage: "Applied",
    appliedOn: "2026-11-17",
    link: "https://xevensolutions.com/careers",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "AI company (Taqwi AI, OmniReacher). You reached their final interview for a Next.js role in April 2025; the email mentions it and what you have done since. Frontend CV named for the role.",
    activity: [
      {
        date: "Apr 17, 2025",
        text: "Final interview for the Next.js role"
      },
      {
        date: "Nov 17",
        text: "Applied by email to HR for Frontend Engineer (React)"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "educative-software-engineer-experienced",
    company: "Educative",
    role: "Software Engineer (Experienced)",
    location: "Lahore",
    source: "Lever (board currently broken)",
    stage: "Draft",
    appliedOn: "2026-11-17",
    link: "https://www.educative.io/careers",
    nextAction: "Message their talent team on LinkedIn; their Lever pages return 404 today",
    due: "2026-11-20",
    notes: "Nice to haves match you: React, Redux, React Native, TypeScript, Next.js, Tailwind, Node.js, Docker. Could not apply because every Lever page of theirs returns 404.",
    activity: [
      {
        date: "Nov 17",
        text: "Tried to apply; Educative's Lever job board is down (404)"
      }
    ]
  },
  {
    id: "intelithic-web-developer",
    company: "Intelithic Solutions",
    role: "Web Developer",
    location: "Johar Town, Lahore · on-site, 5 PM – 1 AM",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.linkedin.com/company/intelithic-solutions/",
    nextAction: "Wait for a reply; follow up if nothing by Nov 25",
    due: "2026-11-25",
    notes: "2–4 years, CMS platforms, strong frontend. Sent with a new Web Developer CV (Lighthouse 82 to 100, Figma/PSD to responsive pages). CMS is the gap: the email asks which CMS they use instead of claiming it.",
    activity: [
      {
        date: "Nov 18",
        text: "Applied by email with the Web Developer CV"
      }
    ]
  },
  {
    id: "viastack-ride-hailing-rfq",
    company: "ViaStack Systems",
    role: "Team quote: full ride-hailing platform (RFQ)",
    location: "Karachi · remote freelance",
    source: "Post · email · RFQ",
    stage: "Awaiting reply",
    appliedOn: "2026-11-16",
    link: "https://viastacksystems.com",
    nextAction: "Wait for their reply or a technical interview invite; follow up Nov 25",
    due: "2026-11-25",
    notes: "Fixed-price RFQ for a whole ride-hailing platform (.NET 10 API, two Expo apps, portals, Go service, GCP/Cloudflare). Your fit: the two apps (Hopn is nearly the same), optionally portals and website. Quote drafted for the whole platform as a team: fixed price, 24 weeks, milestones, support plans.",
    activity: [
      {
        date: "Nov 16",
        text: "Emailed interest with the Hopn store links"
      },
      {
        date: "Nov 16",
        text: "Received the RFQ document"
      },
      {
        date: "Nov 18",
        text: "Full-platform quotation drafted: PKR 35 lakh, 24 weeks, team of 9"
      },
      {
        date: "Nov 18",
        text: "Quotation and filled RFQ sent to ViaStack"
      }
    ]
  },
  {
    id: "e2e-founding-engineer-2026-11-18",
    company: "e2e",
    role: "Founding Engineer",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/e2e/jobs/E1pts33-founding-engineer",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Spring 2026; remote incl. Warsaw, no US visa needed. Emailed the founders (Szymon Rybczak (CEO), Oskar Kwaśniewski (CTO)) with a Founding Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "metal-engineer-lahore-2026-11-18",
    company: "Metal",
    role: "Engineer (cold, Lahore)",
    location: "Lahore · on-site",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.metal.so/careers-metal",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Seed $4.5M Sep 2026; Lahore office. Emailed the founders (Usman Gul (founder)) with a Full-Stack Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "anywhere-fenn-rn-2026-11-18",
    company: "Anywhere (Fenn)",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/anywhere",
    nextAction: "Wait for a reply; follow up once on Nov 25",
    due: "2026-11-25",
    notes: "YC Fall 2026; social map app. Emailed the founders (Charly Delaroche (CEO)) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      }
    ]
  },
  {
    id: "mochatrade-rn-2026-11-18",
    company: "MochaTrade",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/mochatrade",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Spring 2026 + seed $5.5M. Emailed the founders (Utkarsh Sinha, Parth Maheshwari) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "stoa-mts-2026-11-18",
    company: "Stoa",
    role: "Member of Technical Staff",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/stoa/jobs/mWhPwXI-member-of-technical-staff",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; remote in US time zones; Python/SQL gap stated. Emailed the founders (Berat Celik, Kaan Yigit) with a Member of Technical Staff CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "databuddy-fs-2026-11-18",
    company: "Databuddy",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/databuddy",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; fully remote. Emailed the founders (Issa Nassar) with a Full-Stack Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "truemile-fs-2026-11-18",
    company: "TrueMile",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/truemile",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; AI trucking. Emailed the founders (Harpreet Dhaliwal) with a Full-Stack Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "veeza-fs-2026-11-18",
    company: "Veeza AI",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/veeza-ai",
    nextAction: "Wait for a reply; follow up once on Nov 25",
    due: "2026-11-25",
    notes: "YC Fall 2026; visas for weak passports. Emailed the founders (Aly Moursy) with a Full-Stack Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      }
    ]
  },
  {
    id: "quippy-rn-2026-11-18",
    company: "Quippy",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/quippy",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; AI social-skills app. Emailed the founders (Jonathan Li) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "imperfect-rn-2026-11-18",
    company: "Imperfect",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/imperfect",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Spring 2026; AI training coach app. Emailed the founders (Matin Tamizi) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "kebra-rn-2026-11-18",
    company: "Kebra",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/kebra",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; field technicians. Emailed the founders (Luca Hadife, Mohamed Hosny) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "fleety-fs-2026-11-18",
    company: "Fleety",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/fleety",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; AI dispatcher. Emailed the founders (Ben Zhou) with a Full-Stack Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "trynearby-fs-2026-11-18",
    company: "TryNearby",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Draft",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/trynearby",
    nextAction: "Email bounced (members-only group): send the founder a LinkedIn note",
    due: "2026-11-20",
    notes: "YC Summer 2026; creator marketplace. Emailed the founders (Yousef Abdelfattah, Ahmad Ibrahim) with a Full-Stack Engineer CV and the Hopn links. The address is a members-only Google Group and bounced.",
    activity: [
      {
        date: "Nov 18",
        text: "Founder email bounced"
      }
    ]
  },
  {
    id: "snag-fs-2026-11-18",
    company: "Snag",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://joinsnag.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Seed $4M Oct 2026; sublet marketplace. Emailed the founders (Selin Sonmez, Niko Georgantas) with a Full-Stack Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "bilt-rn-2026-11-18",
    company: "Bilt.me",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://bilt.me",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Pre-seed $700K Sep 2026; AI app builder. Emailed the founders (Uku Joost Annus) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "multipolitan-rn-2026-11-18",
    company: "Multipolitan",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://multipolitan.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Pre-seed $2M Nov 2026; consumer app. Emailed the founders (Nirbhay Handa) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "wondering-rn-2026-11-18",
    company: "Wondering",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/wondering",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; AI micro-lessons app. Emailed the founders (Cheng-Wei Hu, Angelica Kosasih) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "trepo-rn-2026-11-18",
    company: "Trepo",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/trepo",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; agentic grocery app. Emailed the founders (Matt Taylor) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "peer-fs-2026-11-18",
    company: "Peer",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/peer",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; AI freight brokerage. Emailed the founders (Aaron Zhang, Felix Peng) with a Full-Stack Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "arbital-rn-2026-11-18",
    company: "Arbital",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/arbital",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; social trading app. Emailed the founders (Karon Pangestu) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "yam-rn-2026-11-18",
    company: "Yam",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/yam",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; AI game app. Emailed the founders (Shan Zhong, Yu Qin) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "cyclon-rn-2026-11-18",
    company: "Cyclon",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/cyclon",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; agent phone. Emailed the founders (Adam Zinebi, Thomas Kiefer) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "deepinteractions-fs-2026-11-18",
    company: "Deep Interactions",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/deep-interactions",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Spring 2026; multiplayer AI app builder. Emailed the founders (Sruthi Viswanathan) with a Full-Stack Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "rezora-fs-2026-11-18",
    company: "Rezora IO",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/rezora-io",
    nextAction: "Wait for a reply; follow up once on Nov 25",
    due: "2026-11-25",
    notes: "YC Fall 2026; AI voice receptionists. Emailed the founders (Yevgeniy Matsay (CTO)) with a Full-Stack Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      }
    ]
  },
  {
    id: "bernard-fs-2026-11-18",
    company: "Bernard",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Draft",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/bernard",
    nextAction: "Email bounced (members-only group): send the founder a LinkedIn note",
    due: "2026-11-20",
    notes: "YC Summer 2026; AI employees for repair firms. Emailed the founders (Dan Katzman, David Goodfellow) with a Full-Stack Engineer CV and the Hopn links. The address is a members-only Google Group and bounced.",
    activity: [
      {
        date: "Nov 18",
        text: "Founder email bounced"
      }
    ]
  },
  {
    id: "aucert-rn-2026-11-18",
    company: "Aucert",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/aucert",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; agents that test mobile apps. Emailed the founders (Vivek Soneja, Rajesh Kumar) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "simulithic-rn-2026-11-18",
    company: "Simulithic",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/simulithic",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; AI app testing. Emailed the founders (Ryan Ning) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "pairio-rn-2026-11-18",
    company: "Pairio",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/pairio",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Spring 2026; AI app for factory technicians. Emailed the founders (Tim Zinkl) with a React Native Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "bloom-fs-2026-11-18",
    company: "Bloom",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://bloomnetwork.ai",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Seed $3.6M Oct 2026; supply-chain marketplace. Emailed the founders (Justin Kosmides) with a Full-Stack Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "ekho-fs-2026-11-18",
    company: "Ekho Labs",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/ekho-labs",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; freight world model. Emailed the founders (Alina Park) with a Full-Stack Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "opera-fs-2026-11-18",
    company: "OpEra",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/opera",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; logistics optimisation. Emailed the founders (Hindy Rossignol, Bernardo Chalita) with a Full-Stack Engineer CV and the Hopn links.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "serpapi-junior-fullstack-2026-11-18",
    company: "SerpApi",
    role: "Junior Fullstack Engineer",
    location: "Remote (worldwide, contractor)",
    source: "Careers page · email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://serpapi.com/careers/junior-fullstack-engineer",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Ruby/Rails, MongoDB, JavaScript; scraping and browser tech are a plus (his Crawlee/Playwright scraper). Said plainly: no Ruby in production. USD 80-100K + profit share.",
    activity: [
      {
        date: "Nov 18",
        text: "Applied by email with the Fullstack Engineer CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "mahaana-senior-software-engineer-2026-11-18",
    company: "Mahaana",
    role: "Senior Software Engineer",
    location: "Karachi (asked about remote)",
    source: "Email (careers@)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.linkedin.com/jobs/view/4487248726",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC fintech. RN preferred, AI-assisted coding central. Stated 3.5 yrs vs 5+, Node vs Python/.NET.",
    activity: [
      {
        date: "Nov 18",
        text: "Applied by email with the Software Engineer CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "hikmah-react-native-2026-11-18",
    company: "Hikmah AI",
    role: "React Native Developer",
    location: "Islamabad (asked about hybrid/remote)",
    source: "Indeed post · named contact email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://bebee.com/pk/jobs/react-native-developer-hikmah-ai-islamabad-islamabad--t7xk-933066746",
    nextAction: "Wait for a reply; follow up Nov 25",
    due: "2026-11-25",
    notes: "Event apps for delegates, drivers and staff: real-time, push, maps, live location, store releases. Gaps stated: offline sync, TDD.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the hiring contact with RN CV and app links"
      }
    ]
  },
  {
    id: "arascow-ai-native-full-stack-2026-11-18",
    company: "Arascow",
    role: "AI-Native Full-Stack Developer",
    location: "Lahore · on-site, 1-10 PM",
    source: "LinkedIn job · email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.linkedin.com/jobs/view/4490872040",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Gave 3 live projects (Hopn x2, repocards) and an AI-process note. No Shopify/WordPress.",
    activity: [
      {
        date: "Nov 18",
        text: "Applied by email"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "panacealogics-react-native-2026-11-18",
    company: "PanaceaLogics",
    role: "React Native Developer (part-time)",
    location: "Remote",
    source: "Careers page email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://jobs.smartrecruiters.com/PanaceaLogics/743999766171787-react-native-developer-remote",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Remote part-time, 2 yrs RN. Gaps stated: native modules, automated tests.",
    activity: [
      {
        date: "Nov 18",
        text: "Applied by email"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "suave-frontend-2026-11-18",
    company: "Suave Solutions",
    role: "Senior Software Engineer (Front-End)",
    location: "Lahore · on-site",
    source: "Classified ad · named contact email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.hrpostingpartner.com/classified-jobs/multiple-positions-2804",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "5+ yrs asked; stated 3.5 and offered mid-level.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the hiring contact"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "techdrop-full-stack-rn-2026-11-18",
    company: "Tech Drop",
    role: "Full Stack Developer (React Native / Node.js)",
    location: "Karachi",
    source: "Rozee",
    stage: "Draft",
    appliedOn: "2026-11-18",
    link: "https://www.rozee.pk/full-stack-developer-react-native-nodejs-karachi-jobs-1959379",
    nextAction: "Apply on Rozee yourself (deadline Nov 21); ask about remote",
    due: "2026-11-21",
    notes: "Closest skill match: sockets chat, Redis, Next, Node, MongoDB.",
    activity: [
      {
        date: "Nov 18",
        text: "Found; needs your Rozee account"
      }
    ]
  },
  {
    id: "payon-frontend-2026-11-18",
    company: "PayOn",
    role: "Senior Frontend Developer (Next.js & TypeScript)",
    location: "Remote · Pakistan",
    source: "LinkedIn Easy Apply",
    stage: "Applied",
    appliedOn: "2026-12-25",
    link: "https://www.linkedin.com/jobs/view/4503847045/",
    nextAction: "Wait for a reply",
    due: "2027-01-01",
    notes: "Payments software for restaurants/hotels; remote, 4 PM to 1 AM. A long shot: they ask 5+ years of Next.js and the form says 2. Pay is described as KPI-based and screen sharing is required in working hours.",
    activity: [
      {
        date: "Nov 18",
        text: "Found; needs your Rozee account"
      },
      {
        date: "Dec 25",
        text: "Easy Apply sent with the Frontend CV"
      }
    ]
  },
  {
    id: "moongate-full-stack-2026-11-18",
    company: "Moongate",
    role: "Full Stack Software Engineer",
    location: "Remote (Asia)",
    source: "Wellfound",
    stage: "Draft",
    appliedOn: "2026-11-18",
    link: "https://wellfound.com/jobs/5031224-full-stack-software-engineer",
    nextAction: "Apply on Wellfound yourself (needs an account)",
    due: "2026-11-20",
    notes: "$70-80k, TS/React/Next/Node/Postgres; 1-10 person startup.",
    activity: [
      {
        date: "Nov 18",
        text: "Found; needs Wellfound account"
      }
    ]
  },
  {
    id: "native-builder-in-residence-2026-11-18",
    company: "Native (withnative.ai)",
    role: "Builder-in-Residence (3-month contract)",
    location: "Remote",
    source: "Hacker News",
    stage: "Draft",
    appliedOn: "2026-11-18",
    link: "https://withnative.ai/careers/builder-in-residence",
    nextAction: "Record four one-minute Looms and apply",
    due: "2026-11-22",
    notes: "$3-6k/month; open-source workstation for agent teams; repocards fits exactly.",
    activity: [
      {
        date: "Nov 18",
        text: "Found; needs your videos"
      }
    ]
  },
  {
    id: "digiamplify-web-developer-2026-11-18",
    company: "DigiAmplify",
    role: "Web Developer (Remote)",
    location: "Remote · 9-6 PKT",
    source: "LinkedIn post · email",
    stage: "Interview",
    appliedOn: "2026-11-18",
    link: "https://www.linkedin.com/search/results/content/",
    nextAction: "Missed the 23 Nov interview; apologised and asked to reschedule to Tue 24 Nov, 3:00 PM PKT. Wait for HR's reply",
    due: "2026-11-24",
    notes: "React/TS/Vite/Node/Express/MySQL. Shortlisted; HR invited him to an online interview and he confirmed.",
    activity: [
      {
        date: "Nov 18",
        text: "Applied by email from the hiring post"
      },
      {
        date: "Nov 21",
        text: "Shortlisted: interview invitation for 23 Nov, 3:00 PM PKT"
      },
      {
        date: "Nov 22",
        text: "Confirmed availability by email"
      },
      {
        date: "Nov 23",
        text: "Missed the interview; sent an apology and asked to reschedule to 24 Nov, 3:00 PM PKT"
      }
    ]
  },
  {
    id: "purelyworks-full-stack-2026-11-18",
    company: "Purely Works",
    role: "Full-Stack Developer (AI-powered products)",
    location: "Remote · Pakistan only",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.linkedin.com/search/results/content/",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Gave PKR 250,000 expected and immediate start, as the post asked. 4+ yrs asked.",
    activity: [
      {
        date: "Nov 18",
        text: "Applied by email from the hiring post"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "fiveloop-full-stack-ai-2026-11-18",
    company: "FiveLoop",
    role: "Senior Full Stack Developer (AI)",
    location: "Lahore · on-site",
    source: "LinkedIn post · HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.linkedin.com/search/results/content/",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "3+ yrs, LLM/AI APIs, Next.js.",
    activity: [
      {
        date: "Nov 18",
        text: "Applied by email from the hiring post"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "mobikart-web-developer-2026-11-18",
    company: "MobiKart.pk",
    role: "Web Developer (Next.js, Supabase)",
    location: "Islamabad · fully on-site",
    source: "LinkedIn post · email",
    stage: "Awaiting reply",
    appliedOn: "2026-11-18",
    link: "https://www.linkedin.com/search/results/content/",
    nextAction: "Wait for shortlisting; follow up once on Dec 28 if silent",
    due: "2026-12-28",
    notes: "Next.js 16, React 19, TS, Supabase; 2-4 yrs. HR (1 Dec): on-site Islamabad only, profile under review. Confirmed on 21 Dec that you can relocate to Islamabad.",
    activity: [
      {
        date: "Nov 18",
        text: "Applied by email from the hiring post"
      },
      {
        date: "Dec 1",
        text: "HR: under review, asked to confirm on-site Islamabad"
      },
      {
        date: "Dec 21",
        text: "Replied: yes, can relocate and start right away"
      }
    ]
  },
  {
    id: "migoaxis-full-stack-2026-11-18",
    company: "MIGO AXIS",
    role: "Full-Stack Engineer",
    location: "Islamabad (asked hybrid)",
    source: "LinkedIn post · email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.linkedin.com/search/results/content/",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Next/React/TS/Node/Supabase.",
    activity: [
      {
        date: "Nov 18",
        text: "Applied by email from the hiring post"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "drs-mobile-2026-11-18",
    company: "DRS",
    role: "Mobile Engineer (open application)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://teamdrs.ai/careers/",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; AI consumer app studio, Türkiye; careers page asks mobile engineers to email. Emailed Osman Elsoz with a Mobile-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "vucar-fs-2026-11-18",
    company: "Vucar",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://vucar.vn",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Pre-Series A Nov 2026; AI-priced used-car auctions, Vietnam. Emailed Jake Long Vu with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "salehli-rn-2026-11-18",
    company: "Salehli",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://salehli.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "$100K Oct 2026; home-maintenance marketplace, Syria. Emailed AbdulRhman Arnaout with a React-Native-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "orbits-rn-2026-11-18",
    company: "Orbits",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://tryorbits.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; AI household manager app. Emailed Nomaan Ahmed, Erik Tillberg with a React-Native-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "maasi-rn-2026-11-18",
    company: "Maasi",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Draft",
    appliedOn: "2026-11-18",
    link: "https://mymaasi.com",
    nextAction: "Email bounced: send the founder a LinkedIn note",
    due: "2026-11-20",
    notes: "Pre-seed Oct 2026; nanny booking, Bengaluru. Emailed Reshov Roy with a React-Native-Engineer CV. Bounced: address does not exist.",
    activity: [
      {
        date: "Nov 18",
        text: "Founder email bounced"
      }
    ]
  },
  {
    id: "reelful-fs-2026-11-18",
    company: "Reelful",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://reelful.app",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; AI video editing agent (AI-Video-Maker hook). Emailed Kate Deyneka with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "nexor-fs-2026-11-18",
    company: "Nexor AI",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://getnexor.ai",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; revenue agents over messaging. Emailed Ian Lee with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "keepconverting-fs-2026-11-18",
    company: "Keep Converting",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://keepconverting.ai",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Pre-seed $2M Sep 2026; AI personalised web stores. Emailed Mohammad El Mougi, Manuel Prinz with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "ghanem-rn-2026-11-18",
    company: "Ghanem",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://ghanem.sa",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Pre-seed ext. Oct 2026; fractional real-estate app, KSA. Emailed Saleh Al-Ghamdi, Amr Essam with a React-Native-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "autobia-fs-2026-11-18",
    company: "Autobia",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://autobia.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Series A $12M Oct 2026; B2B auto-parts marketplace, KSA. Emailed Emad Daghreri, Ahmed Alawfi with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "bounty-fs-2026-11-18",
    company: "Bounty",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://trybounty.ai",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; marketplace to hire AI agents. Emailed Aashna Doshi with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "cartsy-rn-2026-11-18",
    company: "Cartsy",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://cartsy.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; shoppable content + AI shopping agent. Emailed Alain Michel, Raul Dagir with a React-Native-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "rumbo-fs-2026-11-18",
    company: "Rumbo",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://rumbo-ai.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; AI quoting for freight forwarders. Emailed Guido Haissiner with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "nimble-fs-2026-11-18",
    company: "Nimble",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://nimbleops.io",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; AI OS for freight forwarding. Emailed Dhruv Dabriwal (CTO) with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "mirai-fs-2026-11-18",
    company: "Mirai",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://heymirai.ai",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; explore any address as a simulation. Emailed Caleb Lo, Andrew Shum with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "saru-fs-2026-11-18",
    company: "Saru",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://hellosaru.com",
    nextAction: "Wait for a reply; follow up once on Nov 25",
    due: "2026-11-25",
    notes: "a16z speedrun SR007; AI concierge for brands. Emailed Tarun Khasnavis (CTO) with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      }
    ]
  },
  {
    id: "mawsool-fs-2026-11-18",
    company: "Mawsool",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://mawsool.co",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Pre-seed Nov 2026; AI sales intelligence, Riyadh. Emailed Osama Abdelhadi, Oday Ali with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "lazyweb-fs-2026-11-18",
    company: "Lazyweb",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://lazyweb.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; AI growth platform. Emailed Ali Abouelatta with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "alia-fs-2026-11-18",
    company: "Alia",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://usealia.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; AI agents coordinating teams. Emailed Livia Kuga, Thomas Filshill with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "hunar-fs-2026-11-18",
    company: "Hunar.ai",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://hunar.ai",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Series A Oct 2026; AI agents for frontline hiring, India. Emailed Krishna Khandelwal, Shantanu Bhattacharyya with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "vrtx-fs-2026-11-18",
    company: "Vrtx",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://vrtx.sa",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Pre-seed $3.6M Oct 2026; embedded finance, KSA. Emailed Mishal Bin Slimah, Omar Shaaban with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "rwaj-rn-2026-11-18",
    company: "Rwaj",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://rwaj.co",
    nextAction: "Wait for a reply; follow up once on Nov 25",
    due: "2026-11-25",
    notes: "Pre-seed $1.2M Sep 2026; live-stream shopping app (support inbox, asked to forward). Emailed Taher Alblowe with a React-Native-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      }
    ]
  },
  {
    id: "khaime-rn-2026-11-18",
    company: "Khaime",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://khaime.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Pre-seed $500K Nov 2026; stores + WhatsApp AI agent (support inbox, asked to forward). Emailed Gabriel Olokunwolu with a React-Native-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "popcorn-fs-2026-11-18",
    company: "Popcorn Studio AI",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://popcornstudio.ai",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Pre-seed $1M Oct 2026; AI film/video (AI-Video-Maker hook; support inbox). Emailed Shady Essam, Mohamed Hedar with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "onto-rn-2026-11-18",
    company: "Onto",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (funded startup)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://onto.travel",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Pre-seed $1M Oct 2026; hotel price-drop refunds (support inbox). Emailed Jagdeep Singh, Shubham Goyal with a React-Native-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "softpers-se2-2026-11-18",
    company: "Softpers",
    role: "Software Engineer Level II",
    location: "Lahore DHA, on-site",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://jobs.smartrecruiters.com/SoftpersInteractive/744000144465889-software-engineer-level-ii",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Matching role (React/Next/Node); AI agents and automation company. Emailed HR with a Software-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "contour-fs-2026-11-18",
    company: "Contour Software",
    role: "Intermediate Full Stack Developer (asked React roles too)",
    location: "Lahore",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.contour-software.com/careers/",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Role needs .NET/C#: gap stated; Constellation Software centre. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "vaival-fe-2026-11-18",
    company: "Vaival Technologies",
    role: "Front End Developer",
    location: "Lahore, Garden Town",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://vaivaltech.com/career",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Listing may be stale; asked for any upcoming front-end role. Emailed HR with a Front-End-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "i2c-spec-2026-11-18",
    company: "i2c Inc.",
    role: "Front-end / full-stack (speculative)",
    location: "Lahore",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.i2cinc.com/contact-us/",
    nextAction: "Wait for a reply; follow up once on Nov 25",
    due: "2026-11-25",
    notes: "Payments platform; no matching opening listed. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      }
    ]
  },
  {
    id: "pf-spec-2026-11-18",
    company: "Programmers Force",
    role: "Talent pool (speculative)",
    location: "Lahore, Johar Town",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.programmersforce.com/contact-us",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "AI/software for banking and public sector. Emailed HR with a Full-Stack-Developer CV. HR replied 19 Nov: send the resume to their recruitment team; sent 21 Dec.",
    activity: [
      {
        date: "Jan 1",
        text: "Follow-up email sent to the recruitment team"
      },
      {
        date: "Dec 21",
        text: "CV sent to the recruitment team as HR asked"
      },
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      }
    ]
  },
  {
    id: "ssi-spec-2026-11-18",
    company: "Strategic Systems International",
    role: "Web/AI developer (speculative)",
    location: "Lahore",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ssidecisions.com/careers/",
    nextAction: "Wait for a reply; follow up once on Nov 25",
    due: "2026-11-25",
    notes: "Engineering, data and AI delivery since 1992. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      }
    ]
  },
  {
    id: "clustox-spec-2026-11-18",
    company: "Clustox",
    role: "Software engineer (speculative)",
    location: "Lahore",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://clustox.com/contact-us/",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "AI-first engineering company. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "invozone-spec-2026-11-18",
    company: "InvoZone",
    role: "React/RN/Node developer (speculative)",
    location: "Lahore / Islamabad",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://invozone.com/careers",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Software dev + staff augmentation. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "nextbridge-spec-2026-11-18",
    company: "Nextbridge",
    role: "Web/AI developer (speculative)",
    location: "Lahore, Johar Town",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://nextbridge.com/careers",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Software, AI, embedded. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "bitlogicx-spec-2026-11-18",
    company: "Bitlogicx",
    role: "React/Next/Node developer (speculative)",
    location: "Lahore",
    source: "Company careers/HR email",
    stage: "Closed",
    appliedOn: "2026-11-18",
    link: "https://bitlogicx.com/careers",
    nextAction: "Email bounced: the address on their site does not work; reach them on LinkedIn if wanted",
    due: "2026-11-25",
    notes: "Healthcare/fintech/ecommerce/logistics software; React/Next/Node stack. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV; it bounced"
      }
    ]
  },
  {
    id: "tekhqs-spec-2026-11-18",
    company: "TEKHQS",
    role: "Developer (speculative)",
    location: "Lahore",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://tekhqs.com/careers",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "California AI/ERP/Web3 firm, Lahore office. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "tenx-spec-2026-11-18",
    company: "TenX",
    role: "Full-stack for AI products (speculative)",
    location: "Lahore, DHA",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://tenx.ai/career",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Enterprise AI solutions. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "codingpixel-spec-2026-11-18",
    company: "Coding Pixel",
    role: "React Native / React (speculative)",
    location: "Lahore",
    source: "Company careers/HR email",
    stage: "Closed",
    appliedOn: "2026-11-18",
    link: "https://codingpixel.com/career",
    nextAction: "Email bounced: the address on their site does not work; reach them on LinkedIn if wanted",
    due: "2026-11-25",
    notes: "Web and mobile app agency. Emailed HR with a React-Native-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV; it bounced"
      }
    ]
  },
  {
    id: "devbunch-spec-2026-11-18",
    company: "DevBunch",
    role: "Developer (speculative)",
    location: "Lahore, Johar Town",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://devbunch.com/careers",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Custom software. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "pixarsart-spec-2026-11-18",
    company: "Pixarsart Studios",
    role: "Developer (speculative)",
    location: "Lahore",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://pixarsart.com/careers",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Custom software, AI, web and mobile. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "cubix-spec-2026-11-18",
    company: "Cubix",
    role: "React Native developer (speculative)",
    location: "Karachi (asked remote/hybrid)",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.cubix.co/careers",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Mobile apps and games, 1,300+ products. Emailed HR with a React-Native-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "arpatech-spec-2026-11-18",
    company: "Arpatech",
    role: "Developer, remote (speculative)",
    location: "Karachi / remote",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.arpatech.com/careers/",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Software, cloud, infosec. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "nayapay-spec-2026-11-18",
    company: "NayaPay",
    role: "React Native / React (speculative)",
    location: "Karachi (asked remote/hybrid)",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://nayapay.com/careers",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Fintech wallet; said RN not native Swift. Emailed HR with a React-Native-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "dawaai-spec-2026-11-18",
    company: "Dawaai",
    role: "React / React Native (speculative)",
    location: "Karachi (asked remote/hybrid)",
    source: "Company careers/HR email",
    stage: "Closed",
    appliedOn: "2026-11-18",
    link: "https://dawaai.pk/careers",
    nextAction: "Email bounced: the address on their site does not work; reach them on LinkedIn if wanted",
    due: "2026-11-25",
    notes: "Online pharmacy. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV; it bounced"
      }
    ]
  },
  {
    id: "qordata-spec-2026-11-18",
    company: "Qordata",
    role: "Front-end / full-stack (speculative)",
    location: "Karachi (asked remote/hybrid)",
    source: "Company careers/HR email",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://qordata.com/careers",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "AI compliance SaaS. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "bitsclan-spec-2026-11-18",
    company: "Bitsclan",
    role: "Developer for AI products (speculative)",
    location: "Pakistan",
    source: "Company careers/HR email",
    stage: "Closed",
    appliedOn: "2026-11-18",
    link: "https://bitsclan.com/contact-us",
    nextAction: "Email bounced: the address on their site does not work; reach them on LinkedIn if wanted",
    due: "2026-11-25",
    notes: "AI/ML and custom software. Emailed HR with a Full-Stack-Developer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed HR with CV; it bounced"
      }
    ]
  },
  {
    id: "vexo-rn-2026-11-18",
    company: "Vexo",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/vexo",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; AI bracelet + companion app. Emailed Haris Malik, Farqaleet Kiani with a React-Native-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "navi-rn-2026-11-18",
    company: "Navi",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Closed",
    appliedOn: "2026-11-18",
    link: "https://navi.app",
    nextAction: "Email bounced: LinkedIn note to the founder if wanted",
    due: "2026-11-25",
    notes: "Techstars Fall 2026; AI plans on maps. Emailed Thais Blumenthal, Andre Bianchessi with a React-Native-Engineer CV. Bounced (550).",
    activity: [
      {
        date: "Nov 18",
        text: "Founder email bounced"
      }
    ]
  },
  {
    id: "vouch-rn-2026-11-18",
    company: "Vouch",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/vouchwealth",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; AI wealth app, India. Emailed Arnav Ghatiwala with a React-Native-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "loops-fs-2026-11-18",
    company: "Loops AI",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Closed",
    appliedOn: "2026-11-18",
    link: "https://loopsai.com",
    nextAction: "Email bounced: LinkedIn note to the founder if wanted",
    due: "2026-11-25",
    notes: "a16z speedrun SR006; AI commerce OS, Istanbul. Emailed Ari Nazir, Yusuf Bahadir with a Full-Stack-Engineer CV. Bounced (550).",
    activity: [
      {
        date: "Nov 18",
        text: "Founder email bounced"
      }
    ]
  },
  {
    id: "tasteit-rn-2026-11-18",
    company: "Tasteit",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Rejected",
    appliedOn: "2026-11-18",
    link: "https://tasteit.me",
    nextAction: "Closed: not adding team members right now",
    notes: "Techstars Fall 2026; food social app, Tbilisi. Emailed Giorgi Urushadze, Anano Aspanidze with a React-Native-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "They replied: not hiring right now"
      }
    ]
  },
  {
    id: "illume-fs-2026-11-18",
    company: "Illume Labs",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/illume-labs",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; AI health texts. Emailed Pari Latawa, Frank Lee with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "zaplar-fs-2026-11-18",
    company: "Zaplar",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/zaplar",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; AI hotel system, Stockholm. Emailed Douglas Solberg, Jon Milles with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "kairos-fs-2026-11-18",
    company: "Kairos Health",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/kairos-health",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; AI dental front desk. Emailed Tanush Chintala and team with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "atlia-fs-2026-11-18",
    company: "Atlia",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/atlia",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; AI short-term-rental management. Emailed Edmond Niu with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "lumeria-rn-2026-11-18",
    company: "Lumeria",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/lumeria",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; skin scanner app. Emailed Maryanne Alhallak, Anthea Guo with a React-Native-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "vene-fs-2026-11-18",
    company: "Vene Health",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://venehealth.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; AI patient advocate. Emailed Sujal Dhakal, Nik Nandi with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "rollup-rn-2026-11-18",
    company: "Rollup",
    role: "React Native / TypeScript (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://tryrollup.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; user-context SDK (RN SDK pitch). Emailed Jennifer Yim, Nora Xiao with a React-Native-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "egoist-fs-2026-11-18",
    company: "Egoist Machines",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/egoist-machines",
    nextAction: "Wait for a reply; follow up once on Nov 25",
    due: "2026-11-25",
    notes: "YC Summer 2026; portable personal AI context. Emailed Erin McGurk, David Khachaturov with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      }
    ]
  },
  {
    id: "alven-fs-2026-11-18",
    company: "Alven",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://alven.ai",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "a16z speedrun SR007; AI property manager. Emailed Julio-Cezar Scerbina, Christian Brown with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "tash-rn-2026-11-18",
    company: "tash",
    role: "React Native Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/tash",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; trading-card investing app. Emailed John Ohannesian, Nathan Borshell with a React-Native-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "cova-fs-2026-11-18",
    company: "Cova",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/cova",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; paid family caregiving. Emailed Jordan Ibe, Ansh Tandon with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "grocalo-fs-2026-11-18",
    company: "Grocalo",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/grocalo",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; AI creator content (AI-Video-Maker hook). Emailed David Hwang, Alex Yee with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "vyra-fs-2026-11-18",
    company: "Vyra",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/vyra",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; AI content agent (AI-Video-Maker hook). Emailed Caleb Pong (CTO) with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "axelrod-fs-2026-11-18",
    company: "Axelrod",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/axelrod",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; autonomous hotel office. Emailed Adrian Stoica, Saman Sayahpour with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "palisade-fs-2026-11-18",
    company: "Palisade",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/palisade",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Summer 2026; AI sales agent for marketplaces. Emailed Jonathan Salama with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "theo-fs-2026-11-18",
    company: "Theo",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://www.ycombinator.com/companies/theo",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "YC Fall 2026; AI website builder for small businesses. Emailed Miles Pines with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "sam-fs-2026-11-18",
    company: "Sam (Quo Labs)",
    role: "Full-Stack Engineer (cold)",
    location: "Remote",
    source: "Founder email (YC / speedrun / Techstars)",
    stage: "Applied",
    appliedOn: "2026-11-18",
    link: "https://withsam.com",
    nextAction: "Wait for a reply; follow up once on Nov 25",
    due: "2026-11-25",
    notes: "a16z speedrun SR006; AI caretaker for seniors. Emailed Audrey Lo, Jenny Wen with a Full-Stack-Engineer CV.",
    activity: [
      {
        date: "Nov 18",
        text: "Emailed the founders with CV"
      }
    ]
  },
  {
    id: "g2i-staff-se-rl-datasets-2026-11-19",
    company: "G2i",
    role: "Staff Software Engineer – Coding & RL Environment Datasets",
    location: "Remote · contract",
    source: "Ashby (unlisted posting)",
    stage: "Applied",
    appliedOn: "2026-11-19",
    link: "https://jobs.ashbyhq.com/g2i/76286c1b-24dc-4d24-a0ac-178775ab9a64",
    nextAction: "Watch for the take-home (1-2 h); do it without AI tools",
    due: "2026-11-26",
    notes: "Designing coding tasks for frontier-lab model training. Wants senior+ or prior task-building; note said 3.5 yrs and pointed to repocards. English answered C1 or lower.",
    activity: [
      {
        date: "Nov 19",
        text: "Applied on Ashby (success page)"
      }
    ]
  },
  {
    id: "zenomusic-mobile-developer-2026-11-19",
    company: "ZenoMusic",
    role: "Mobile Developer (Flutter / React Native)",
    location: "Remote · full-time (team in Dar es Salaam)",
    source: "Company careers page",
    stage: "Applied",
    appliedOn: "2026-11-19",
    link: "https://zenomusic.io/apply",
    nextAction: "Wait for a reply; follow up 25 Nov if quiet",
    due: "2026-11-25",
    notes: "AI music studio for Africa. Mobile Developer CV, Hopn store links, honest gaps (no audio player or mobile-money payments yet). Confirmation email received.",
    activity: [
      {
        date: "Nov 19",
        text: "Applied on careers page ('Application sent' + confirmation email)"
      }
    ]
  },
  {
    id: "imtiaz-full-stack-developer-2026-11-19",
    company: "Imtiaz Group (Private) Limited",
    role: "Full Stack Developer (React.js, Next.js, NestJS, PHP)",
    location: "Karachi · on-site",
    source: "LinkedIn post (job flyer)",
    stage: "Applied",
    appliedOn: "2026-11-19",
    link: "https://imtiaz.com.pk/career-opportunity/",
    nextAction: "Wait for a reply; deadline was 22 Nov",
    due: "2026-11-26",
    notes: "Emailed the careers inbox with subject 'Full Stack Developer - Karachi' and the Full Stack Developer CV. Post asks 4+ yrs (3.5 stated), NestJS/PHP/GraphQL gaps stated, open to relocating from Lahore.",
    activity: [
      {
        date: "Nov 19",
        text: "Emailed CV (no bounce)"
      }
    ]
  },
  {
    id: "hbox-digital-react-native-2026-11-20",
    company: "HBOX Digital Pakistan",
    role: "React Native Mobile App Developer",
    location: "Karachi (DHA) · asked about remote",
    source: "LinkedIn job post (email in post)",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://pk.linkedin.com/jobs/view/react-native-mobile-app-developer-at-hbox-digital-pakistan-4492437619",
    nextAction: "Wait for a reply; follow up 27 Nov if quiet",
    due: "2026-11-27",
    notes: "Emailed HR with the React Native Mobile App Developer CV and Hopn store links. Post asks 3+ yrs React Native: stated RN in production since Mar 2026 (React/TS 3.5 yrs). Also mentioned their Full-Stack (Web & AI Automation) role, honest: no PHP/WordPress.",
    activity: [
      {
        date: "Nov 20",
        text: "Emailed CV 01:06 PKT (no bounce)"
      }
    ]
  },
  {
    id: "hud-product-engineer-frontend-2026-11-20",
    company: "HUD (YC W25)",
    role: "Product Engineer, Frontend & Design",
    location: "Remote (Asia) / San Francisco / Singapore",
    source: "YC job board → Ashby form",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://jobs.ashbyhq.com/hud/0b162d2d-1390-41b5-8202-40cbc1771f3d",
    nextAction: "Wait for a reply; follow up 27 Nov if quiet",
    due: "2026-11-27",
    notes: "AI data infrastructure (agent environments + DataVendor marketplace). Stack match: Next.js, React, TS, Tailwind, TanStack Query, Zustand. Answers: first-month idea = make the agent trace view readable (steps, first failure, run diff); Remote (Asia) from Lahore; relocation Yes only with visa sponsorship. $100K–$225K listed.",
    activity: [
      {
        date: "Nov 20",
        text: "Submitted on Ashby ('successfully submitted')"
      }
    ]
  },
  {
    id: "social-champ-mobile-developer-2026-11-20",
    company: "Social Champ",
    role: "Mobile Application Developer (React Native)",
    location: "Karachi (Gulshan-e-Iqbal)",
    source: "Company careers page (Techstars portfolio)",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://www.socialchamp.com/careers/",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Social-media scheduling SaaS. Emailed careers inbox with subject 'Mobile Application Developer' (as the page asks) and the Mobile Application Developer CV. Said open to relocating to Karachi or remote.",
    activity: [
      {
        date: "Nov 20",
        text: "Emailed CV 01:13 PKT (no bounce)"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "fiverivers-software-engineer-mern-2026-11-20",
    company: "FiveRivers Technologies",
    role: "Software Engineer (MERN)",
    location: "Lahore · on-site",
    source: "Zoho careers page (email on page)",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://fiveriverstech.zohorecruit.com/jobs/Careers",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Post asks 1–2 yrs (he has 3.5). Emailed jobs inbox with the Software Engineer MERN CV; mentioned their agentic/generative AI practice.",
    activity: [
      {
        date: "Nov 20",
        text: "Emailed CV 01:39 PKT (no bounce)"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "kwanso-full-stack-mern-2026-11-20",
    company: "Kwanso",
    role: "Software Engineer - Full Stack (MERN)",
    location: "Lahore · on-site",
    source: "Rozee repost of LinkedIn; company site inbox",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://kwanso.com",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Their Lever board was 404, so emailed the general inbox naming the role. Gaps stated: no Angular/GraphQL in production, Docker day-to-day only.",
    activity: [
      {
        date: "Nov 20",
        text: "Emailed CV 01:39 PKT (no bounce)"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "transcure-frontend-react-2026-11-20",
    company: "Transcure",
    role: "Frontend Developer (React/TypeScript)",
    location: "Lahore",
    source: "Rozee repost of LinkedIn; company site inbox",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://transcure.net/",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "US medical billing/RCM with AI agents; screens for clinicians to review AI-generated notes. Post is a junior band: asked to be considered for mid-level too. Gap stated: no Vitest/Testing Library in production.",
    activity: [
      {
        date: "Nov 20",
        text: "Emailed CV 01:39 PKT (no bounce)"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "hr-navigator-full-stack-web-mobile-2026-11-20",
    company: "HR Navigator (client: Belgian startup)",
    role: "Junior to Mid-Level Full Stack Developer (Web & Mobile)",
    location: "Model Town, Lahore · on-site, 11–7",
    source: "Company careers page (Manatal)",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://www.careers-page.com/navigatorhr/job/7X75376X",
    nextAction: "Wait for a reply; follow up 27 Nov if quiet",
    due: "2026-11-27",
    notes: "Node/Nest/React/Next/TS/React Native for a Belgian student-jobs platform. Range PKR 170–220K: entered current 200K, expected 220K (his choice), notice Immediately. T&C ticked with his OK.",
    activity: [
      {
        date: "Nov 20",
        text: "Submitted on Manatal ('successfully submitted')"
      }
    ]
  },
  {
    id: "squatwolf-mobile-app-dev-easyapply-2026-11-20",
    company: "SQUATWOLF",
    role: "Mobile Application Developer (React Native)",
    location: "Karachi · on-site",
    source: "LinkedIn Easy Apply",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://www.linkedin.com/jobs/view/4488936551/",
    nextAction: "Wait for a reply; check LinkedIn messages",
    due: "2026-11-27",
    notes: "Dubai gym-wear brand, 1–3 yrs RN, Redux Toolkit, push, Firebase. React Native Developer CV (file named Mobile Application Developer). Answers: Java 0, iOS 1, Swift 0.",
    activity: [
      {
        date: "Nov 20",
        text: "Easy Apply submitted"
      }
    ]
  },
  {
    id: "squatwolf-frontend-easyapply-2026-11-20",
    company: "SQUATWOLF",
    role: "Frontend Developer (React / Next.js)",
    location: "Karachi · on-site",
    source: "LinkedIn Easy Apply",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://www.linkedin.com/jobs/view/4488948133/",
    nextAction: "Wait for a reply; check LinkedIn messages",
    due: "2026-11-27",
    notes: "Headless e-commerce storefront (Next.js, Tailwind, Shopify Storefront GraphQL, English/Arabic RTL). Frontend Developer CV. Answers: JavaScript 3, HTML5 3. Gap: Shopify/GraphQL.",
    activity: [
      {
        date: "Nov 20",
        text: "Easy Apply submitted"
      }
    ]
  },
  {
    id: "shiza-frontend-easyapply-2026-11-20",
    company: "Shiza Enterprises",
    role: "Frontend Developer",
    location: "Islamabad · remote",
    source: "LinkedIn Easy Apply",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://www.linkedin.com/jobs/view/4491617687/",
    nextAction: "Wait for a reply; check LinkedIn messages",
    due: "2026-11-27",
    notes: "2+ yrs frontend, web + mobile UI. Frontend Developer CV. One-page Easy Apply.",
    activity: [
      {
        date: "Nov 20",
        text: "Easy Apply submitted"
      }
    ]
  },
  {
    id: "beam-ai-product-engineer-easyapply-2026-11-20",
    company: "Beam AI",
    role: "Product Engineer",
    location: "Karachi · on-site",
    source: "LinkedIn Easy Apply",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://www.linkedin.com/jobs/view/4490597157/",
    nextAction: "Wait for a reply; check LinkedIn messages",
    due: "2026-11-27",
    notes: "Self-learning AI agents platform; asks 4+ yrs (3.5 stated by CV). Answers: open to Karachi in person, immediately available, PKR 3,000,000/yr gross, why-Beam text (end-to-end features, AI agents at Boolmind, Hopn apps).",
    activity: [
      {
        date: "Nov 20",
        text: "Easy Apply submitted"
      }
    ]
  },
  {
    id: "cloudexify-software-engineer-easyapply-2026-11-20",
    company: "CloudExify",
    role: "Software Engineer (remote contract)",
    location: "Pakistan · remote",
    source: "LinkedIn Easy Apply",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://www.linkedin.com/jobs/view/4491609524/",
    nextAction: "Wait for a reply; check LinkedIn messages",
    due: "2026-11-27",
    notes: "Small studio (Next.js, React, React Native, AI agents). Full Stack CV (file named Software Engineer). Answers: bachelor's yes, remote yes, 3 yrs.",
    activity: [
      {
        date: "Nov 20",
        text: "Easy Apply submitted"
      }
    ]
  },
  {
    id: "webdesignshop-fullstack-ai-2026-11-20",
    company: "Web Design Shop",
    role: "Full Stack Developer – AI & Automation",
    location: "Gulberg, Lahore · on-site, 7 PM–4 AM",
    source: "LinkedIn post (Pakistan IT Jobs, email in post)",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://www.linkedin.com/search/results/content/?keywords=webdesignshop%20full%20stack",
    nextAction: "Wait for a reply; follow up 27 Nov if quiet",
    due: "2026-11-27",
    notes: "React/Next/Node + LLM APIs, agents, prompt engineering. Full Stack Developer (AI & Automation) CV. Gap stated: backend in Node.js rather than Python. Said the night shift works.",
    activity: [
      {
        date: "Nov 20",
        text: "Emailed CV ~07:10 PKT (no bounce)"
      }
    ]
  },
  {
    id: "thinkdigitally-rn-2026-11-20",
    company: "Think Digitally",
    role: "Software Engineer – React Native",
    location: "Karachi · hybrid",
    source: "LinkedIn post (shared by recruiters, email in post)",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://www.linkedin.com/search/results/content/?keywords=think%20digitally%20react%20native",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "1–2 yrs RN, React Navigation, store publishing. Software Engineer (React Native) CV + Hopn store links. Open to relocating to Karachi.",
    activity: [
      {
        date: "Nov 20",
        text: "Emailed CV ~07:10 PKT (no bounce)"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "dakar-senior-rn-2026-11-20",
    company: "Dakar Software",
    role: "Senior React Native Developer",
    location: "Karachi · on-site",
    source: "LinkedIn post (Pakistan IT Jobs, email in post)",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://www.linkedin.com/search/results/content/?keywords=dakar%20software%20react%20native",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "Asks 4+ yrs RN, native modules, performance tuning. Honest: RN in production since Mar 2026; asked to be considered for this or a mid-level role. Open to relocating to Karachi.",
    activity: [
      {
        date: "Nov 20",
        text: "Emailed CV ~07:10 PKT (no bounce)"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "paypeople-ai-engineer-2026-11-20",
    company: "PayPeople",
    role: "Junior AI Engineer (and other engineering roles)",
    location: "Lahore · on-site, morning shift",
    source: "Indeed alert → careers page email",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://paypeople.pk/careers",
    nextAction: "Wait for a reply; follow up on Jan 8 if none",
    due: "2027-01-08",
    notes: "HR/payroll SaaS (850+ organisations, 200K+ workforce monthly). Subject format 'Application: Engineering'. AI Engineer CV; asked to be considered at mid level too.",
    activity: [
      {
        date: "Nov 20",
        text: "Emailed CV ~07:20 PKT (no bounce)"
      },
      {
        date: "Jan 1",
        text: "Follow-up email sent"
      }
    ]
  },
  {
    id: "momentum-fintech-mobile-2026-11-20",
    company: "UAE fintech client (via recruiter Muqadas Fatima)",
    role: "Full-Stack / Mobile Developer (digital gold wallet, cards)",
    location: "Pakistan · remote/hybrid",
    source: "LinkedIn post by a 1st-degree recruiter (email in post)",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://www.linkedin.com/search/results/content/?keywords=hiringmomentum21",
    nextAction: "Wait for the recruiter's reply; follow up 27 Nov if quiet",
    due: "2026-11-27",
    notes: "Subject 'Frontend Developer – Mobile'. Full-Stack Mobile Developer CV + Hopn store links. Gaps stated: 3.5 yrs not 4+, no banking/wallet app, payments only Stripe (no Apple/Google Pay, 3-D Secure). Client not named; recruiter uses a gmail address.",
    activity: [
      {
        date: "Nov 20",
        text: "Emailed CV ~07:45 PKT (no bounce)"
      }
    ]
  },
  {
    id: "momentum-fintech-banking-portal-2026-11-20",
    company: "UAE fintech client (via recruiter Muqadas Fatima)",
    role: "Frontend / Full-Stack Developer – Corporate Banking Portal",
    location: "Pakistan · remote/hybrid",
    source: "LinkedIn post by a 1st-degree recruiter (email in post)",
    stage: "Applied",
    appliedOn: "2026-11-20",
    link: "https://www.linkedin.com/search/results/content/?keywords=hiringmomentum21",
    nextAction: "Wait for the recruiter's reply; follow up 27 Nov if quiet",
    due: "2026-11-27",
    notes: "Subject 'Frontend Developer – Banking Portal'. Frontend Developer CV. Payroll upload/approval screens, Direct Debit UI. Gaps stated: 3.5 yrs not 4+, no maker-checker/banking in production, no Arabic/RTL.",
    activity: [
      {
        date: "Nov 20",
        text: "Emailed CV ~07:45 PKT (no bounce)"
      }
    ]
  },
  {
    id: "innovage-fullstack-2026-11-24",
    company: "Innovage.io",
    role: "Full-Stack (MERN) Software Engineer",
    location: "Lahore · Remote for now",
    source: "Google site:linkedin.com/jobs (past 24 h)",
    stage: "Draft",
    appliedOn: "2026-11-24",
    link: "https://www.linkedin.com/jobs/view/4492391122/",
    nextAction: "Apply today (small companies close at ~30 applicants)",
    notes: "2-3 yrs, entry level, telecom operations software (React/Vite/Tailwind, Node/Express, MySQL+PostgreSQL, Redis queues). 32 applicants, 20h old at scan. Fits: React, Node, Postgres, queues-style work. Gaps: strong SQL depth, telecom/billing, Playwright/Sentry. Needs excellent English for North American client calls. Apply via the LinkedIn post/Easy Apply.",
    activity: [
      {
        date: "Nov 24",
        text: "Found by the daily Google scan"
      }
    ]
  },
  {
    id: "faraway-technologies-react-2026-12-18",
    company: "Faraway Technologies",
    role: "Mid-Level React.js Developer",
    location: "Karachi · On-site",
    source: "Google site:linkedin.com/jobs (past 24 h)",
    stage: "Draft",
    appliedOn: "2026-12-18",
    link: "https://www.linkedin.com/jobs/view/4502548972/",
    nextAction: "Apply today (small companies close at ~30 applicants)",
    notes: "Entry-level seniority tag, React.js, Redux, REST APIs, agency client work; under 25 applicants and minutes old at scan. Fits: React, Redux, API integration, agency-style delivery. Gaps: needs a move to Karachi; years and pay not stated. Check the company first (the description says founded in 2026 and long-standing together). Apply on LinkedIn.",
    activity: [
      {
        date: "Dec 18",
        text: "Found by the daily Google scan"
      }
    ]
  },
  {
    id: "freight-advisor-mern-2026-12-20",
    company: "Freight Advisor",
    role: "MERN Stack Developer",
    location: "Lahore · On-site",
    source: "Google site:linkedin.com/jobs (past 24 h)",
    stage: "Draft",
    appliedOn: "2026-12-20",
    link: "https://www.linkedin.com/jobs/view/4502062898/",
    nextAction: "Apply today (small companies close at ~30 applicants)",
    notes: "Found by the past-week re-run of the Google search (posted 18 Dec, 31 applicants at scan, entry-level tag). Fits: MongoDB, Express, React, Node, TypeScript, REST APIs, Redux/Context, auth, Git/CI. Gaps: logistics or SaaS background is a plus (you have SaaS); years and pay not stated. Apply on LinkedIn (no email in the job).",
    activity: [
      {
        date: "Dec 20",
        text: "Found by the daily Google scan"
      }
    ]
  },
  {
    id: "art-web-solution-junior-web-2026-12-20",
    company: "Art Web Solution",
    role: "Junior Web Developer",
    location: "Karachi · On-site",
    source: "Google site:linkedin.com/jobs (past 24 h)",
    stage: "Draft",
    appliedOn: "2026-12-20",
    link: "https://www.linkedin.com/jobs/view/4502812545/",
    nextAction: "Apply today (small companies close at ~30 applicants)",
    notes: "Web design agency, 7 hours old and under 25 applicants at scan. Fits: front end plus Node, responsive sites, Git. Gaps: a junior role below your level (HTML/CSS/basic JS, PHP or Node), needs a move to Karachi, pay likely low. Apply on LinkedIn (no email in the job).",
    activity: [
      {
        date: "Dec 20",
        text: "Found by the daily Google scan"
      }
    ]
  },
  {
    id: "othtech-mern-multan-2026-12-21",
    company: "OTHTECH",
    role: "MERN Stack Developer",
    location: "Multan · On-site only",
    source: "LinkedIn public job search (past 24 h)",
    stage: "Draft",
    appliedOn: "2026-12-21",
    link: "https://www.linkedin.com/jobs/view/4502850324/",
    nextAction: "Apply today (small companies close at ~30 applicants)",
    notes: "Google found nothing today; found in LinkedIn's public job search about 15 minutes after posting, under 25 applicants. Fits: MongoDB, Express, React, Node, REST APIs, Git, AI coding tools used with real understanding of the code. Gaps: pay PKR 50,000-60,000/month (far below your target), 1-2 years asked, 12 PM-9 PM, on-site in Multan only (remote/hybrid refused), join within 7 days. Apply by email with CV + GitHub (address in the private daily file); they promise a reply within 24 hours.",
    activity: [
      {
        date: "Dec 21",
        text: "Found by the daily scan (LinkedIn public job search)"
      }
    ]
  },
  {"id": "ayhollywood-camp-website-2026-12-22", "company": "Hollywood (dance camp)", "role": "Freelance website redesign", "location": "Remote · Freelance", "source": "Threads (@ayhollywood)", "stage": "Draft", "appliedOn": "2026-12-22", "link": "https://www.threads.com/@ayhollywood/post/DhOSR4IG7C5", "nextAction": "Apply by email/link, or DM (he or Claude in a live session sends DMs; the scan never does)", "notes": "44.1K followers, not verified. Wants an affordable redo of a dance-camp website and has all the pictures; still answering replies and asking for rates. Fits: fast visual Next.js site. Red flags: 142 replies, low budget. Decide your project rate first.", "activity": [{"date": "Dec 22", "text": "Found by the daily Threads scan"}]},
  {"id": "hygienepass-website-redesign-2026-12-22", "company": "Hygiene Pass (UK)", "role": "Freelance website redesign", "location": "Remote · Freelance", "source": "Threads (@adityarbs02)", "stage": "Draft", "appliedOn": "2026-12-22", "link": "https://www.threads.com/@adityarbs02/post/DhLG8vhEzGD", "nextAction": "Apply by email/link, or DM (he or Claude in a live session sends DMs; the scan never does)", "notes": "Weak lead: 71 followers, stated budget USD 1,200 (another post says USD 1,000), 119 replies, and the site is an empty new WordPress install. Ask for a deposit before any work.", "activity": [{"date": "Dec 22", "text": "Found by the daily Threads scan"}]},
  {"id": "joquin-p-website-2026-12-22", "company": "Joquin Paskel (individual)", "role": "Freelance website (scope not stated)", "location": "Remote · Freelance", "source": "Threads (@joquin_p)", "stage": "Draft", "appliedOn": "2026-12-22", "link": "https://www.threads.com/@joquin_p/post/DhN7SbMlj6B", "nextAction": "Apply by email/link, or DM (he or Claude in a live session sends DMs; the scan never does)", "notes": "Weak lead: 60 followers, no scope or budget, seems to be a small charity effort and may be unpaid. 88 replies.", "activity": [{"date": "Dec 22", "text": "Found by the daily Threads scan"}]},
  {"id": "meridian-review-software-engineer-2026-12-23", "company": "Meridian Review Group", "role": "Software Engineer", "location": "Remote · check if Pakistan is accepted", "source": "LinkedIn public job search (past 24 h)", "stage": "Closed", "appliedOn": "2026-12-23", "link": "https://www.linkedin.com/jobs/view/4503562262/", "nextAction": "None: LinkedIn: the post was removed", "notes": "Fits: TypeScript, React, Next.js, Node.js, Vercel, LLM APIs; no minimum years. Gaps: data pipelines, technical SEO at scale. Red flags: very high stated pay for a group of news sites, no careers page. Apply on LinkedIn.", "activity": [{"date": "Dec 23", "text": "Found by the daily scan (LinkedIn public job search)"}, {"date": "Jan 2", "text": "LinkedIn: the post was removed"}]},
  {"id": "remotejobsone-creative-developer-2026-12-23", "company": "RemoteJobsOne (employer not named)", "role": "Creative Developer, Frontend", "location": "Remote · Pakistan allowed", "source": "freehire (company hiring systems)", "stage": "Draft", "appliedOn": "2026-12-23", "link": "https://freehire.me/jobs/creative-developer-frontend-remote-worldwide-remotejobsone-vggkpbim", "nextAction": "Apply by the link, then finish the second step from their email", "notes": "Weak lead: the real employer is hidden. Fits: Next.js, React, TypeScript, Figma to code, Core Web Vitals. Gaps: portfolio of animated marketing sites (GSAP, Framer Motion, Three.js), headless CMS.", "activity": [{"date": "Dec 23", "text": "Found by the daily freehire scan"}]},
  {"id": "james-jernigan-websites-2026-12-23", "company": "James Jernigan", "role": "Freelance personal-brand websites", "location": "Remote · Freelance", "source": "Threads (@james__jernigan)", "stage": "Draft", "appliedOn": "2026-12-23", "link": "https://www.threads.com/@james__jernigan/post/DhQzFpPpJQE", "nextAction": "Apply by email/link, or DM (he or Claude in a live session sends DMs; the scan never does)", "notes": "1,508 followers, no badge. Under USD 2,000 per site, possibly several. 63 replies; may be a poll more than a brief. Fit: fast Next.js sites. Gap: no personal-brand site to show.", "activity": [{"date": "Dec 23", "text": "Found by the daily Threads scan"}]},
  {"id": "cheyenne-cleaning-website-2026-12-23", "company": "Cheyenne (commercial cleaning business)", "role": "Freelance business website", "location": "Remote · Freelance", "source": "Threads (@a.work._of.art_)", "stage": "Draft", "appliedOn": "2026-12-23", "link": "https://www.threads.com/@a.work._of.art_/post/DhRV5JMo9I-", "nextAction": "Apply by email/link, or DM (he or Claude in a live session sends DMs; the scan never does)", "notes": "2,049 followers, no badge. No budget given, 117 replies. Fit: simple site with a quote form.", "activity": [{"date": "Dec 23", "text": "Found by the daily Threads scan"}]},
  {"id": "kimberly-armstrong-website-2026-12-23", "company": "Kimberly Armstrong (small business)", "role": "Freelance website help (scope not stated)", "location": "Remote · Freelance", "source": "Threads (@kkbykim)", "stage": "Draft", "appliedOn": "2026-12-23", "link": "https://www.threads.com/@kkbykim/post/DhRhToNFCBV", "nextAction": "Apply by email/link, or DM (he or Claude in a live session sends DMs; the scan never does)", "notes": "Weak lead: 185 followers, no details or budget, 74 replies. The site may be on Wix or WordPress.", "activity": [{"date": "Dec 23", "text": "Found by the daily Threads scan"}]},
  {"id": "digital-forms-react-native-mid-2026-12-24", "company": "Digital Forms", "role": "React Native Developer (Mid)", "location": "Remote · B2B contract · Poland-based company: ask about Pakistan", "source": "Company careers page (found through Threads)", "stage": "Draft", "appliedOn": "2026-12-24", "link": "https://digitalforms.recruitee.com/o/react-native-developer-mid", "nextAction": "Yours to do: the form has a CAPTCHA and asks about a Polish business", "notes": "Posted 22 Dec. Asks 2+ years of commercial React Native, TypeScript, REST APIs and daily use of AI tools. Fit: Hopn apps live on both stores, Claude Code every day. Gaps: automated testing; check your commercial React Native time against the 2+ years. The jobs are for upcoming projects.", "activity": [{"date": "Dec 24", "text": "Found by the daily scan (company careers page)"}, {"date": "Jan 1", "text": "Checked the form: CAPTCHA, so not sent"}]},
  {"id": "digital-forms-frontend-mid-2026-12-24", "company": "Digital Forms", "role": "Frontend Developer (Mid)", "location": "Remote · B2B contract · Poland-based company: ask about Pakistan", "source": "Company careers page (found through Threads)", "stage": "Draft", "appliedOn": "2026-12-24", "link": "https://digitalforms.recruitee.com/o/frontend-developer-mid", "nextAction": "Yours to do: the form has a CAPTCHA and asks about a Polish business", "notes": "Posted 22 Dec. Asks 2+ years of frontend work, React and TypeScript, REST APIs, daily use of AI tools. Fit: 2 AI SaaS front ends in production, Figma to code. Gap: automated testing basics. A Fullstack Developer (Mid) job is open too.", "activity": [{"date": "Dec 24", "text": "Found by the daily scan (company careers page)"}, {"date": "Jan 1", "text": "Checked the form: CAPTCHA, so not sent"}]},
  {"id": "lapis-full-stack-engineer-2026-12-24", "company": "Lapis (listed as \"by AUS\")", "role": "Full Stack Engineer", "location": "Remote · Pakistan · night shift (about 9 PM to 9 AM PKT)", "source": "freehire (company hiring systems)", "stage": "Draft", "appliedOn": "2026-12-24", "link": "https://freehire.me/jobs/full-stack-engineer-by-aus-eleydu3m", "nextAction": "Decide on the night shift first, then apply by the link and answer the screening questions", "notes": "Posted 24 Dec. Fit: Next.js, React 19, TypeScript, Supabase/Postgres, daily AI coding tools. Gaps: they require a production e-commerce checkout and hands-on payment webhooks. Red flags: sells \"research-supply products\" (ask what these are); sole developer on call; 60 to 90 day trial. The apply link opened a job board home page at scan, so search for the title there.", "activity": [{"date": "Dec 24", "text": "Found by the daily freehire scan"}]},
  {"id": "einora-website-2026-12-24", "company": "EINORA (Abel Peter Fenix)", "role": "Freelance web developer", "location": "Remote · Freelance", "source": "Threads (@abelpeterfenix)", "stage": "Draft", "appliedOn": "2026-12-24", "link": "https://www.threads.com/@abelpeterfenix/post/DhUTrORoOp6", "nextAction": "Apply by email/link, or DM (he or Claude in a live session sends DMs; the scan never does)", "notes": "154 followers, Dallas, no badge seen. AI tutor in development; stated budget USD 10,000, 94 replies in 3 hours. Fit: your AI SaaS front ends. Not clear if it is the website or the app: ask first, and ask for a deposit.", "activity": [{"date": "Dec 24", "text": "Found by the daily Threads scan"}]},
  {"id": "yogamani-law-firm-website-2026-12-24", "company": "Yogamani Marappan (law firm website)", "role": "Freelance law firm website", "location": "Remote · Freelance", "source": "Threads (@yogamani98)", "stage": "Draft", "appliedOn": "2026-12-24", "link": "https://www.threads.com/@yogamani98/post/DhUsNxTn5J7", "nextAction": "Apply by email/link, or DM (he or Claude in a live session sends DMs; the scan never does)", "notes": "Weak lead: 116 followers, no budget, 29 replies in about an hour. Fit: fast Next.js business site. DM with a portfolio.", "activity": [{"date": "Dec 24", "text": "Found by the daily Threads scan"}]},
  {"id": "augment-lab-frontend-2026-12-26", "company": "Augment Lab", "role": "Frontend Engineer", "location": "Remote · Pakistan", "source": "Company careers page (found through freehire)", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://www.augmentlab.co/careers/frontend-engineer", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "due": "2027-01-06", "notes": "Asks 3+ years of modern JavaScript, React and CSS. Frontend CV sent. Their steps: first conversation, a look at your work or a short exercise, then a decision. Prepare one real accessibility example for the interview. Pay not stated.", "activity": [{"date": "Dec 26", "text": "Found by the daily scan (company careers page)"}, {"date": "Dec 30", "text": "Form submitted with the Frontend CV; confirmation email received"}]},
  {"id": "augment-lab-mobile-2026-12-26", "company": "Augment Lab", "role": "Mobile App Developer", "location": "Islamabad · Full-time", "source": "Company careers page (found through freehire)", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://www.augmentlab.co/careers/mobile-app-developer", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "notes": "Asks 3+ years in React Native, Flutter, Swift or Kotlin and apps shipped to the stores. Fit: Hopn's two apps are live on both stores. Gap: under a year of React Native store releases. Needs a move to Islamabad. The note mentions the Frontend application from Dec 30.", "activity": [{"date": "Dec 26", "text": "Found by the daily scan (company careers page)"}, {"date": "Jan 1", "text": "Applied on their form with the React Native CV"}], "due": "2027-01-08"},
  {"id": "penaxis-full-stack-2026-12-26", "company": "Penaxis", "role": "Full-Stack Software Engineer", "location": "DHA Rahbar, Lahore · On-site", "source": "freehire (company hiring systems)", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://www.penaxis.com/careers/full-stack-software-engineer", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "notes": "Good front-end and AI fit. Said upfront: Python only in a personal project, light Docker and server work. Backup if it bounces: the form on their site.", "activity": [{"date": "Dec 30", "text": "Email sent with the full stack CV"}, {"date": "Dec 26", "text": "Found by the daily freehire scan"}], "due": "2027-01-06"},
  {"id": "flatgigs-full-stack-agentic-ai-2026-12-26", "company": "Flatgigs", "role": "Full-Stack Engineer - Agentic AI", "location": "Lahore · On-site", "source": "freehire (company hiring systems)", "stage": "Applied", "appliedOn": "2027-01-02", "link": "https://apply.workable.com/flatgigs/j/EAD583BE6A/", "nextAction": "Wait for a reply; check again on Jan 9", "notes": "Open since 30 Nov and listed again on 25 Dec. Asks 2-4 years full stack and 1+ year building with AI agents. Fit: Next.js, React, TypeScript, Node, scheduled AI agents, Claude Code, repocards. Gaps: RAG, vector databases, Docker. You applied for their Frontend Engineer roles in January 2026.", "activity": [{"date": "Dec 26", "text": "Found by the daily freehire scan; it was on the apply-yourself list since November"}, {"date": "Jan 2", "text": "Application form received (their confirmation email)"}], "due": "2027-01-09"},
  {"id": "ab-ark-full-stack-2026-12-26", "company": "AB Ark", "role": "Full Stack Developer", "location": "Johar Town, Lahore · On-site", "source": "freehire (company hiring systems)", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://www.abark.tech/careers/full-stack-developer", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "notes": "Asks 1-2 years with a modern JavaScript framework, Node.js, Python or PHP, and a database. Fit: React, Node.js, MongoDB, PostgreSQL. You are above the level, so pay may be low. Ask about working hours.", "activity": [{"date": "Dec 30", "text": "Applied through the form on their page"}, {"date": "Dec 26", "text": "Found by the daily freehire scan"}], "due": "2027-01-06"},
  {"id": "opt-link-hub-mern-2026-12-26", "company": "OPT Link Hub", "role": "MERN Stack Developer", "location": "Bahria Town, Lahore · On-site, 2-10 PM", "source": "freehire (company hiring systems)", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://freehire.me/jobs/mern-stack-developer-opt-link-hub-zknem4ut", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "notes": "Exact stack, but aimed at juniors. Asked about a mid-level seat and the pay range.", "activity": [{"date": "Dec 30", "text": "Email sent with the full stack CV"}, {"date": "Dec 26", "text": "Found by the daily freehire scan"}], "due": "2027-01-06"},
  {"id": "threads-parrywtf-frontend-2026-12-26", "company": "@parrywtf (company not named)", "role": "Frontend Developer", "location": "Remote · or Bangalore", "source": "Threads (@parrywtf)", "stage": "Draft", "appliedOn": "2026-12-26", "link": "https://www.threads.com/@parrywtf/post/DhY3aUmmUNM", "nextAction": "DM on Threads: ask for the product link, the pay and whether remote includes Pakistan", "notes": "React and Next.js for a learning product, shipped daily, fast on cheap phones, daily use of AI tools. Fit: a client site from Lighthouse 82 to 100. Weak points: small account, no company name, no pay given.", "activity": [{"date": "Dec 26", "text": "Found by the daily Threads scan"}]},
  {"id": "funavry-software-engineer-mern-2026-12-27", "company": "Funavry Technologies", "role": "Software Engineer (MERN)", "location": "Lahore · DHA Phase 8 · Contract", "source": "freehire (company hiring systems)", "stage": "Closed", "appliedOn": "2026-12-27", "link": "https://freehire.me/jobs/full-stack-engineer-own-features-from-idea-to-launch-funavry-dkxnl6gv", "nextAction": "Closed: the page says it no longer accepts applications", "notes": "Asks 1-2 years: React or Next.js, Node.js, PostgreSQL/MySQL or MongoDB, REST and GraphQL. AI APIs are a plus. Fit: exact stack, more experience than asked. Gap: GraphQL. Check first: the page lists PKR 500,000-700,000 a month, unusually high for 1-2 years, and the same careers page has unfinished test listings. Confirm the pay and that the role is real.", "activity": [{"date": "Dec 27", "text": "Found by the daily freehire scan"}, {"date": "Jan 1", "text": "Checked: the job is closed"}]},
  {"id": "decentrasec-ai-full-stack-2026-12-27", "company": "DecentraSec", "role": "AI & Full-Stack Engineer", "location": "Remote · Karachi", "source": "freehire (company hiring systems)", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://freehire.me/jobs/ai-full-stack-engineer-decentrasec-ymvv7khh", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "notes": "On their site since 17 Dec. Wants TypeScript, React/Next.js, Node.js or Python, and practical work with LLMs, RAG or API design. Process: CV with live links, a short build task, a technical call. Fit: Next.js, Node, LLM features in production. Gap: RAG. No pay or years stated. Said upfront: no production RAG and no post-quantum work.", "activity": [{"date": "Dec 27", "text": "Found by the daily freehire scan"}, {"date": "Jan 1", "text": "Applied on their form with the Full Stack CV"}], "due": "2027-01-08"},
  {"id": "acme-one-software-engineer-mern-2026-12-27", "company": "Acme One", "role": "Software Engineer (MERN)", "location": "Lahore · On-site only", "source": "freehire (company hiring systems)", "stage": "Applied", "appliedOn": "2027-01-01", "link": "https://freehire.me/jobs/full-stack-web-engineer-mern-python-applications-acme-one-mlitxnlm", "nextAction": "Wait for a reply; follow up on Jan 8 if none", "notes": "1-3 years. MongoDB, Express, React and Node.js, or Python. Next.js, Redux and payment gateways are a plus. Fit: exact MERN stack. Gaps: Docker and CI/CD (optional). An older advert for the same role ran in October, so ask if it is still open.", "activity": [{"date": "Dec 27", "text": "Found by the daily freehire scan"}, {"date": "Jan 1", "text": "Applied on their form with the Full Stack CV"}], "due": "2027-01-08"},
  {"id": "applivity-mern-2026-12-27", "company": "Applivity", "role": "MEAN/MERN Full Stack Developer", "location": "Islamabad · On-site", "source": "freehire (company hiring systems)", "stage": "Draft", "appliedOn": "2026-12-27", "link": "https://freehire.me/jobs/mean-mern-full-stack-developer-applivity-pvt-ltd-uwb5a3mb", "nextAction": "Wait: their careers page lists no open roles", "notes": "3+ years, PKR 200,000-250,000 a month. React or Angular, Node/Express, MongoDB and SQL. Fit: React, Node, MongoDB. Gap: Docker and CI/CD are a plus. Their own careers page says no open roles today, so confirm first.", "activity": [{"date": "Dec 27", "text": "Found by the daily freehire scan"}, {"date": "Jan 1", "text": "Checked again: no open roles on their page"}]},
  {"id": "thirtyzero-full-stack-2026-12-27", "company": "ThirtyZero", "role": "Full-Stack Web Developer", "location": "Lahore · Full-time", "source": "freehire (company hiring systems)", "stage": "Applied", "appliedOn": "2026-12-30", "link": "https://freehire.me/jobs/full-stack-web-developer-build-ai-enhanced-applications-thirtyzero-4mrzemvh", "nextAction": "Wait for a reply; follow up on Jan 6 if none", "notes": "Dashboards, internal tools and automations. Asked if the role is open, and for the stack and pay range.", "activity": [{"date": "Dec 30", "text": "Email sent with the full stack CV"}, {"date": "Dec 27", "text": "Found by the daily freehire scan"}], "due": "2027-01-06"},
  {"id": "threads-clientscave-junior-full-stack-2026-12-27", "company": "ClientsCave client (not named)", "role": "Junior Full-Stack Developer (AI-assisted), freelance", "location": "Remote · Worldwide · US client", "source": "Threads (@johangozlan)", "stage": "Draft", "appliedOn": "2026-12-27", "link": "https://www.threads.com/@johangozlan/post/DhZz9bNmE2g", "nextAction": "Read the brief: https://clientscave.com/requirements/5c7d19eb-5309-4551-a55f-05b7ca67c05f. Contact only if it costs no money", "notes": "USD 15 an hour, 1-3 years. Finish and release an existing platform: React, Next.js, Node/Express, Expo/React Native, PostgreSQL, MongoDB, using Claude Code and Codex. Very close fit. Gaps: Docker, AWS, telephony. Watch out: the site asks for 6 Stars (its own credits) to open the chat, and the client is not named.", "activity": [{"date": "Dec 27", "text": "Found by the daily Threads scan"}]},
];

const githubProfile = "https://github.com/HuzaifaBinShahid";

const seededOutreach: Outreach[] = [
  {"id": "ai-wateen-associate-ai-ml-engineer-2026-12-21", "name": "Hiring team", "company": "Wateen Telecom", "title": "Associate AI/ML Engineer", "region": "Lahore · On-site", "linkedin": "https://careers.wateen.com/jobs?q=AI%2FML", "status": "Draft ready", "angle": "GenAI/agentic/RAG + MERN: your LLM features, scheduled agents and n8n fit the agentic part", "researchNote": "Wateen careers portal, posted 26 Nov 2026: LLMs, RAG, n8n/LangChain, MCP, MERN; also wants Python ML (PyTorch, Hugging Face), fine-tuning, CV. 4 entry-level 'Management Trainee Officer' AI/ML openings also posted 21 Oct. Apply needs a portal account.", "message": "Not drafted: apply after your AI-engineering prep (needs a Wateen portal account).", "shared": "Nothing sent", "track": "ai-engineering"},
  {
    id: "sehrish-khan-arbisoft-2026-11-20",
    name: "Sehrish Khan",
    company: "Arbisoft",
    title: "Associate Talent Management",
    region: "Pakistan",
    linkedin: "https://www.linkedin.com/in/sehrish-khan-70603a280/",
    status: "Sent",
    angle: "Asked about mid-level React / Next.js / React Native openings, or what it would take to join",
    researchNote: "1st-degree connection: direct LinkedIn message with the Full Stack Developer CV attached, 20 Nov 2026.",
    message: "Hi Sehrish, hope you're doing well. I'm a full-stack developer in Lahore with 3.5 years in React, Next.js, Node.js and React Native. At Boolmind I built the front ends of 2 AI SaaS products that went to production, and this year I shipped a ride-booking company's passenger and driver apps to both app stores as their only mobile developer.\n\nI'd really like to work at Arbisoft. The openings I saw are mostly senior and lead roles. Are there mid-level frontend, full-stack or React Native positions open or coming up? If not, what would make my profile a stronger fit for Arbisoft? I've attached my CV.\n\nThank you,\nHuzaifa",
    shared: "Full Stack Developer CV attached"
  },
  {
    id: "haleema-khan-netsol-2026-11-20",
    name: "Haleema Khan",
    company: "NETSOL Technologies Pakistan",
    title: "Talent Acquisition Specialist",
    region: "Pakistan",
    linkedin: "https://www.linkedin.com/in/haleema-khan179/",
    status: "Sent",
    angle: "Asked about mid-level React / Next.js / React Native openings, or what it would take to join",
    researchNote: "2nd-degree: connection request with a personal note (Premium: unlimited notes), 20 Nov 2026. When accepted, send the CV with a short thank-you message.",
    message: "Hi Haleema, I'm a Lahore-based full-stack developer (React, Next.js, Node.js, React Native; 3.5 yrs). I built 2 AI SaaS front ends and shipped a ride-booking app to both app stores. Are there openings at NetSol that fit, or what would it take to join? Happy to send my CV.",
    shared: "CV offered on reply"
  },
  {
    id: "alhan-rauf-systems-2026-11-20",
    name: "Alhan Rauf",
    company: "Systems Limited",
    title: "Assistant Manager – Talent Acquisition",
    region: "Pakistan",
    linkedin: "https://www.linkedin.com/in/alhan-rauf/",
    status: "Sent",
    angle: "Asked about mid-level React / Next.js / React Native openings, or what it would take to join",
    researchNote: "2nd-degree: connection request with a personal note (Premium: unlimited notes), 20 Nov 2026. When accepted, send the CV with a short thank-you message.",
    message: "Hi Alhan, I'm a Lahore-based full-stack developer (React, Next.js, Node.js, React Native; 3.5 yrs). I built 2 AI SaaS front ends and shipped a ride-booking app to both app stores. Are there openings at Systems Limited that fit, or what would it take to join? Happy to send my CV.",
    shared: "CV offered on reply"
  },
  {
    id: "hamid-akhtar-devsinc-2026-11-20",
    name: "Hamid Akhtar",
    company: "Devsinc",
    title: "Senior Talent Acquisition Specialist",
    region: "Pakistan",
    linkedin: "https://www.linkedin.com/in/hamidakhtar07/",
    status: "Sent",
    angle: "Asked about mid-level React / Next.js / React Native openings, or what it would take to join",
    researchNote: "2nd-degree: connection request with a personal note (Premium: unlimited notes), 20 Nov 2026. When accepted, send the CV with a short thank-you message.",
    message: "Hi Hamid, I'm a Lahore-based full-stack developer (React, Next.js, Node.js, React Native; 3.5 yrs). I built 2 AI SaaS front ends and shipped a ride-booking app to both app stores. Are there openings at Devsinc that fit, or what would it take to join? Happy to send my CV.",
    shared: "CV offered on reply"
  },
  {
    id: "anayat-ullah-educative-2026-11-20",
    name: "Anayat Ullah",
    company: "Educative",
    title: "Associate Recruiter",
    region: "Pakistan",
    linkedin: "https://www.linkedin.com/in/anayat-ullah-060852254/",
    status: "Sent",
    angle: "Asked about mid-level React / Next.js / React Native openings, or what it would take to join",
    researchNote: "2nd-degree: connection request with a personal note (Premium: unlimited notes), 20 Nov 2026. When accepted, send the CV with a short thank-you message.",
    message: "Hi Anayat, I'm a Lahore-based full-stack developer (React, Next.js, Node.js, React Native; 3.5 yrs). I built 2 AI SaaS front ends and shipped a ride-booking app to both app stores. Are there openings at Educative that fit, or what would it take to join? Happy to send my CV.",
    shared: "CV offered on reply"
  },
  {
    id: "riffat-nabi-gosaas-2026-11-20",
    name: "Riffat Nabi",
    company: "GoSaaS",
    title: "Talent Acquisition Manager",
    region: "Pakistan",
    linkedin: "https://www.linkedin.com/in/riffat-nabi-148820179/",
    status: "Sent",
    angle: "Asked about mid-level React / Next.js / React Native openings, or what it would take to join",
    researchNote: "2nd-degree: connection request with a personal note (Premium: unlimited notes), 20 Nov 2026. When accepted, send the CV with a short thank-you message.",
    message: "Hi Riffat, I'm a Lahore-based full-stack developer (React, Next.js, Node.js, React Native; 3.5 yrs). I built 2 AI SaaS front ends and shipped a ride-booking app to both app stores. Are there openings at GoSaaS that fit, or what would it take to join? Happy to send my CV.",
    shared: "CV offered on reply"
  },
  {
    id: "sahar-afzal-10pearls-2026-11-20",
    name: "Sahar Afzal",
    company: "10Pearls",
    title: "Talent Partner",
    region: "Pakistan",
    linkedin: "https://www.linkedin.com/in/sahar-afzal-ab6ab0260/",
    status: "Sent",
    angle: "Asked about mid-level React / Next.js / React Native openings, or what it would take to join",
    researchNote: "2nd-degree: connection request with a personal note (Premium: unlimited notes), 20 Nov 2026. When accepted, send the CV with a short thank-you message.",
    message: "Hi Sahar, I'm a Lahore-based full-stack developer (React, Next.js, Node.js, React Native; 3.5 yrs). I built 2 AI SaaS front ends and shipped a ride-booking app to both app stores. Are there openings at 10Pearls that fit, or what would it take to join? Happy to send my CV.",
    shared: "CV offered on reply"
  },
  {
    id: "saleha-tahir-tkxel-2026-11-20",
    name: "Saleha Tahir",
    company: "Tkxel",
    title: "HRBP & Talent Acquisition",
    region: "Pakistan",
    linkedin: "https://www.linkedin.com/in/saleha-tahir-/",
    status: "Sent",
    angle: "Asked about mid-level React / Next.js / React Native openings, or what it would take to join",
    researchNote: "2nd-degree: connection request with a personal note (Premium: unlimited notes), 20 Nov 2026. When accepted, send the CV with a short thank-you message.",
    message: "Hi Saleha, I'm a Lahore-based full-stack developer (React, Next.js, Node.js, React Native; 3.5 yrs). I built 2 AI SaaS front ends and shipped a ride-booking app to both app stores. Are there openings at Tkxel that fit, or what would it take to join? Happy to send my CV.",
    shared: "CV offered on reply"
  },
  {
    id: "hafsa-arshad-contour-2026-11-20",
    name: "Hafsa Arshad",
    company: "Contour Software",
    title: "Technical Recruiter",
    region: "Pakistan",
    linkedin: "https://www.linkedin.com/in/hafsa-arshad/",
    status: "Sent",
    angle: "Asked about mid-level React / Next.js / React Native openings, or what it would take to join",
    researchNote: "2nd-degree: connection request with a personal note (Premium: unlimited notes), 20 Nov 2026. When accepted, send the CV with a short thank-you message.",
    message: "Hi Hafsa, I'm a Lahore-based full-stack developer (React, Next.js, Node.js, React Native; 3.5 yrs). I built 2 AI SaaS front ends and shipped a ride-booking app to both app stores. Are there openings at Contour Software that fit, or what would it take to join? Happy to send my CV.",
    shared: "CV offered on reply"
  },
  {
    id: "salma-shahab-venturedive-2026-11-20",
    name: "Salma Shahab",
    company: "VentureDive",
    title: "Lead Talent Acquisition",
    region: "Pakistan",
    linkedin: "https://www.linkedin.com/in/salma-shahab-52596a146/",
    status: "Sent",
    angle: "Asked about mid-level React / Next.js / React Native openings, or what it would take to join",
    researchNote: "2nd-degree: connection request with a personal note (Premium: unlimited notes), 20 Nov 2026. When accepted, send the CV with a short thank-you message.",
    message: "Hi Salma, I'm a Lahore-based full-stack developer (React, Next.js, Node.js, React Native; 3.5 yrs). I built 2 AI SaaS front ends and shipped a ride-booking app to both app stores. Are there openings at VentureDive that fit, or what would it take to join? Happy to send my CV.",
    shared: "CV offered on reply"
  },
  {
    id: "lobna-mahmoud",
    name: "Lobna Mahmoud",
    company: "Undisclosed startup",
    title: "Recruitment Consultant",
    region: "Remote role · Pakistan eligibility pending",
    linkedin: "https://www.linkedin.com/in/lobna-mahmoud-41bbb991/",
    status: "Draft ready",
    angle: "React, Next.js, TypeScript, and three years of production frontend experience",
    researchNote: "Lobna shared a remote mid-level Frontend Engineer opportunity. LinkedIn requires Premium InMail to message her directly because she is a second-degree connection, so no message or connection request was sent.",
    message: "Hi Lobna, I saw your remote mid-level Frontend Engineer role. I have three years of experience building production work with React, Next.js and TypeScript, including SaaS dashboards, API integrations, realtime features and mobile workflows. I am based in Lahore, Pakistan. Could you let me know whether the role can hire remotely from Pakistan? I would be glad to share my CV and GitHub profile.",
    shared: "CV and GitHub profile offered on reply · no message sent"
  },
  {
    id: "zeno-rocha",
    name: "Zeno Rocha",
    company: "Resend",
    title: "Founder & CEO",
    region: "San Francisco · remote team",
    linkedin: "https://www.linkedin.com/in/zenorocha/",
    status: "Draft ready",
    angle: "Developer experience, product surfaces, and AI-assisted workflows",
    researchNote: "Resend’s founder has recently shared rapid MCP adoption and a remote-company team culture.",
    message: "Hi Zeno — I’ve been following Resend’s focus on developer experience, and the recent growth in MCP usage caught my attention. I’m a frontend and mobile engineer from Lahore with around three years of React, Next.js, TypeScript, real-time, and API-heavy product work, plus React Native. If Resend ever needs hands-on help with a frontend feature, dashboard, or mobile surface, I’d be glad to share relevant work: https://github.com/HuzaifaBinShahid\n\nHuzaifa",
    shared: "GitHub profile included · CV not attached"
  },
  {
    id: "steven-tey",
    name: "Steven Tey",
    company: "Dub.co",
    title: "Founder & CEO",
    region: "Seattle · distributed product team",
    linkedin: "https://www.linkedin.com/in/steventey",
    status: "Draft ready",
    angle: "Open-source growth tooling, analytics dashboards, and integrations",
    researchNote: "Dub builds partner-growth infrastructure and has publicly emphasized shipping product integrations and developer experience.",
    message: "Hi Steven — I came across Dub’s work around partner growth infrastructure and the way you keep the product close to developers. I build React, Next.js, and TypeScript interfaces with dashboards, API integrations, state management, and performance in mind; I also ship React Native apps when a product needs mobile. If there is ever a frontend or product-surface backlog where extra hands would help, I’d be happy to share work: https://github.com/HuzaifaBinShahid\n\nHuzaifa",
    shared: "GitHub profile included · CV not attached"
  },
  {
    id: "vicente-escobar",
    name: "Vicente Escobar Blanc",
    company: "Cacttus",
    title: "Co-Founder & CTO",
    region: "Chile · startup team",
    linkedin: "https://www.linkedin.com/in/vicenteescobarblanc",
    status: "Draft ready",
    angle: "Next.js and React Native product work for a mobile-first insurtech",
    researchNote: "Cacttus is an insurtech product with a stack that includes Next.js and React Native.",
    message: "Hi Vicente — I read about Cacttus and liked that you are building across both the web and mobile product surfaces. I have around three years of React, Next.js, TypeScript, and React Native experience, including real-time features, maps, notifications, and API-driven flows. If Cacttus ever needs help moving a frontend or mobile feature forward, I’d be glad to share relevant work: https://github.com/HuzaifaBinShahid\n\nHuzaifa",
    shared: "GitHub profile included · CV not attached"
  },
  {
    id: "jan-vaclavik",
    name: "Jan Václavík",
    company: "Belcode",
    title: "CEO & Co-Founder",
    region: "Prague · startup studio",
    linkedin: "https://www.linkedin.com/in/vaclavikjan",
    status: "Sent",
    angle: "MVP delivery across React web and React Native mobile",
    researchNote: "Belcode focuses on turning startup concepts into shipped web and mobile products. A tailored LinkedIn InMail was sent on Oct 13, 2026.",
    message: "Hi Jan, I came across Belcode and liked the mix of product discovery and rapid web and mobile delivery.\n\nI am a frontend and mobile engineer with three years of production experience in React, Next.js, TypeScript and React Native. Recently, I shipped airport ride sharing apps with live maps, real time chat, navigation, notifications and API integrations. I also build SaaS dashboards, booking workflows and payment integrations.\n\nIf Belcode ever needs reliable frontend or mobile capacity for a client delivery, I would be happy to share relevant work or help with a small scoped feature first.\n\nHuzaifa",
    shared: "LinkedIn InMail sent · Relevant work offered on reply · No attachment"
  },
  {
    id: "william-bowman",
    name: "William Bowman",
    company: "PageHub",
    title: "Founder",
    region: "Los Angeles · early-stage SaaS",
    linkedin: "https://www.linkedin.com/in/gcphost",
    status: "Draft ready",
    angle: "Next.js, Tailwind, visual editing, and performance-sensitive UI",
    researchNote: "PageHub recently launched as a visual layer on top of a Next.js and Tailwind stack.",
    message: "Hi William — I saw PageHub’s launch and liked the idea of a visual layer that still respects real Next.js and Tailwind code. I work in React, Next.js, TypeScript, and Tailwind, with experience building reusable UI, SaaS dashboards, API integrations, and performance-focused flows. If there is a UI or product feature where another frontend engineer could help, I’d be glad to share work: https://github.com/HuzaifaBinShahid\n\nHuzaifa",
    shared: "GitHub profile included · CV not attached"
  },
  {
    id: "andrew-mikhov",
    name: "Andrew Mikhov",
    company: "databerry.app",
    title: "Founder & Product Engineer",
    region: "Romania · product builder",
    linkedin: "https://ro.linkedin.com/in/weareandrei",
    status: "Draft ready",
    angle: "AI SaaS dashboards, integrations, and founder-product collaboration",
    researchNote: "Andrew has shipped several products in 2026, including an AI-powered founder dashboard.",
    message: "Hi Andrew — I came across databerry and liked the practical founder-dashboard angle. I’ve spent around three years building React, Next.js, and TypeScript product interfaces, including AI SaaS dashboards, React Query/Axios integrations, and real-time features; I also build with React Native. If you ever want an extra frontend pair of hands on a product experiment or feature, I’d be happy to share work: https://github.com/HuzaifaBinShahid\n\nHuzaifa",
    shared: "GitHub profile included · CV not attached"
  },
  {
    id: "sergiu-batrinac",
    name: "Sergiu Batrinac",
    company: "Early-stage SaaS products",
    title: "Co-Founder & Engineer",
    region: "Bucharest · product studio",
    linkedin: "https://ro.linkedin.com/in/sergiu-batrinac",
    status: "Draft ready",
    angle: "Production-ready SaaS interfaces and feature delivery",
    researchNote: "Sergiu presents his work around shipping TypeScript and Next.js SaaS products for early-stage companies.",
    message: "Hi Sergiu — I saw your work around helping early-stage teams turn product ideas into SaaS. I’m a frontend and mobile engineer with around three years in React, Next.js, TypeScript, SaaS dashboards, state management, and API-heavy product features. If you have a client build or product feature that could use reliable frontend support, I’d be glad to share work: https://github.com/HuzaifaBinShahid\n\nHuzaifa",
    shared: "GitHub profile included · CV not attached"
  },
  {
    id: "cristian-bote",
    name: "Cristian Bote",
    company: "Get AI Dev / SuperPrompts",
    title: "Founder & Product Builder",
    region: "Romania · remote",
    linkedin: "https://ro.linkedin.com/in/cristianbote",
    status: "Draft ready",
    angle: "AI products, React Native, and fast product iteration",
    researchNote: "Cristian builds AI and product systems with TypeScript, React, React Native, and Next.js.",
    message: "Hi Cristian — your work across Get AI Dev and product automation caught my attention, especially the mix of AI tooling and real product delivery. I build React, Next.js, TypeScript, and React Native features, including dashboards, real-time flows, notifications, maps, and API integrations. If one of your products or client projects needs extra frontend or mobile support, I’d be happy to share work: https://github.com/HuzaifaBinShahid\n\nHuzaifa",
    shared: "GitHub profile included · CV not attached"
  },
  {
    id: "m-robi",
    name: "M. Robi",
    company: "ProofEcho",
    title: "Founder",
    region: "Indonesia · SaaS builder",
    linkedin: "https://id.linkedin.com/in/m-robi",
    status: "Replied",
    angle: "SaaS product polish, dashboard UX, and testimonial-product surfaces",
    researchNote: "Robi replied on Sep 23, 2026. He is not hiring or subcontracting now, but reviewed Huzaifa's GitHub, liked the RepoCards idea, and kept the profile for possible future work.",
    message: "Hi Robi — ProofEcho looks like a thoughtful product, especially the mix of collection flows, embeddable widgets, and analytics. I have around three years of React, Next.js, TypeScript, Tailwind, and API-driven product work, and I also build React Native applications. If you ever want help polishing a product surface, dashboard, or new feature, I’d be happy to share work: https://github.com/HuzaifaBinShahid\n\nHuzaifa",
    shared: "GitHub profile included · CV not attached"
  },
  {
    id: "marian-putirac",
    name: "Marian Putirac",
    company: "Independent dev studio",
    title: "Founder & Senior React Developer",
    region: "Romania · client product studio",
    linkedin: "https://ro.linkedin.com/in/marian-putirac-b7a3bab7",
    status: "Draft ready",
    angle: "React/Next.js and React Native capacity for client product work",
    researchNote: "Marian runs a development studio and has shipped web and cross-platform mobile products for clients.",
    message: "Hi Marian — I came across your work running a product-focused dev studio and the mix of React, Next.js, and React Native delivery. I’m a frontend and mobile engineer with around three years of experience in that same stack, including SaaS dashboards, APIs, real-time features, maps, and mobile notifications. If you ever need overflow support on a client delivery, I’d be happy to share work: https://github.com/HuzaifaBinShahid\n\nHuzaifa",
    shared: "GitHub profile included · CV not attached"
  },
  {
    id: "arslan-mir",
    name: "Arslan Mir",
    company: "AssureLogix",
    title: "Founder",
    region: "United States · healthcare technology",
    linkedin: "https://www.linkedin.com/in/arslanmir",
    status: "Sent",
    angle: "Healthcare revenue workflows, product dashboards, and clear user journeys",
    researchNote: "Arslan is building AssureLogix, a healthcare technology platform focused on turning complex clinical data into revenue workflows. A tailored LinkedIn InMail was sent on Oct 13, 2026.",
    message: "Hi Arslan, I have been looking at AssureLogix and the goal of turning complicated healthcare data into useful revenue workflows.\n\nMaking complex information clear for operations teams is work I enjoy. I build React, Next.js, TypeScript and React Native product interfaces, with experience in dashboards, API integrations, real time status flows, maps, notifications and booking systems.\n\nIf a dashboard, workflow or mobile surface needs implementation support, I would be glad to share relevant work and start with a focused piece of work.\n\nHuzaifa",
    shared: "LinkedIn InMail sent · Relevant work offered on reply · No attachment"
  },
  {
    id: "muhammad-sufyan",
    name: "Muhammad Sufyan",
    company: "CODEdinate",
    title: "Founder & CEO",
    region: "Multan, Pakistan · industrial technology",
    linkedin: "https://www.linkedin.com/in/muhammad-sufyan-4175b7323",
    status: "Draft ready",
    angle: "AI powered management systems, real time product workflows, and user facing dashboards",
    researchNote: "Muhammad is building CODEdinate, including a multimodal AI engine and management systems for industrial technology.",
    message: "Hi Muhammad, I saw the CODEdinate work around AI powered management systems and the multimodal engine you are preparing for the cloud. Making complex AI workflows clear and useful for users is the kind of product work I enjoy. I have around three years of React, Next.js, TypeScript, React Native and API driven experience, along with AI integrations and Playwright and Puppeteer automation. If you ever need help with a dashboard, workflow or mobile surface, I would be happy to share relevant work: https://github.com/HuzaifaBinShahid\n\nHuzaifa",
    shared: "GitHub profile included · CV not attached"
  },
  {
    id: "m-faris",
    name: "M. Faris D. K.",
    company: "Farisium",
    title: "Founder",
    region: "Indonesia · AI product builder",
    linkedin: "https://www.linkedin.com/in/m-faris-d-k-638291135",
    status: "Sent",
    angle: "AI product experiences, frontend architecture, and polished customer journeys",
    researchNote: "Faris is building Farisium, an AI powered creative ecosystem focused on scalable digital products and automation. Free LinkedIn message sent Sep 25, 2026.",
    message: "Hi Faris, I liked Farisium and its AI powered creative ecosystem. I have three years of React, Next.js, TypeScript, React Native and API driven product work, plus AI integrations. If a frontend or mobile feature needs support, I would be happy to help. https://github.com/HuzaifaBinShahid",
    shared: "GitHub profile shared · CV not attached"
  },
  {
    id: "aakash-kumar",
    name: "Aakash Kumar",
    company: "Codezania",
    title: "Founder",
    region: "New Delhi, India · product studio",
    linkedin: "https://www.linkedin.com/in/aakash-kumar-codezania",
    status: "Sent",
    angle: "CRM and ERP delivery, responsive product interfaces, and client project capacity",
    researchNote: "Aakash leads Codezania, which builds business websites, SaaS platforms, custom web applications, CRMs, and ERPs. Free LinkedIn message sent Sep 25, 2026.",
    message: "Hi Aakash, I like Codezania's work across CRMs, ERPs and custom web products. I have three years of React, Next.js, TypeScript, React Native and API driven product experience. If a client delivery needs frontend or mobile support, I would be happy to help. https://github.com/HuzaifaBinShahid",
    shared: "GitHub profile shared · CV not attached"
  },
  {
    id: "alfian-azzam",
    name: "Alfian Azzam Haryanto",
    company: "DizzBooth / DizzPOS",
    title: "SaaS Founder",
    region: "Indonesia · product engineer",
    linkedin: "https://www.linkedin.com/in/alfian-azzam",
    status: "Sent",
    angle: "Multi app SaaS products, real time interfaces, and mobile product delivery",
    researchNote: "Alfian is building DizzBooth and DizzPOS, multi app SaaS products with real time and mobile product surfaces. Free LinkedIn message sent Sep 25, 2026.",
    message: "Hi Alfian, I saw DizzBooth and DizzPOS and liked what you are building. I have three years of React, Next.js, TypeScript and React Native work, including real time features, notifications and APIs. If a user facing React or mobile feature needs support, I would be happy to help. https://github.com/HuzaifaBinShahid",
    shared: "GitHub profile shared · CV not attached"
  },
  {
    id: "glideups",
    name: "Glideups team",
    company: "Glideups",
    title: "Contract development partnership",
    region: "Karachi, Pakistan · remote contract work",
    linkedin: "https://www.linkedin.com/company/glideups/",
    status: "Sent",
    angle: "React and React Native capacity for web and app delivery, real time product features, API integrations, and UI polish",
    researchNote: "Glideups publicly asked freelancers and agencies to share portfolios for contract web and app work. A tailored portfolio comment was posted on Oct 11, 2026.",
    message: "Hi Glideups team, I am interested in supporting your contract web and app work. I am a frontend and mobile engineer from Lahore with three years of production experience using React, Next.js, TypeScript and React Native. Recently I have delivered SaaS dashboards, API integrations, realtime chat and notification flows, mapping features, and mobile apps for live users. I can help with React web work, React Native apps, UI polish, integrations, and automation where needed. GitHub: https://github.com/HuzaifaBinShahid Recent project: https://github.com/HuzaifaBinShahid/Repo-cards Happy to discuss how I can help with the current workload.",
    shared: "GitHub profile and Repo cards project link posted in a LinkedIn comment · CV not attached"
  },
  {
    id: "nessovo-agentic-ai-mobile-dev-2026-11-13",
    name: "Hiring team",
    company: "Nessovo Technologies",
    title: "Agentic AI Mobile App Developer (React Native / Expo)",
    region: "Lahore · Johar Town · on-site",
    linkedin: "https://www.linkedin.com/company/nessovo-technologies/",
    status: "Sent",
    angle: "Shipped two React Native apps to both stores in 4 months (Hopn) plus LLM/AI-agent work, the exact React Native + Expo + LLM mix they ask for",
    researchNote: "LinkedIn company post, about 18 h old on Nov 13, 2026: 2 yrs React Native + Expo, EAS Build/Submit, OpenAI/Anthropic APIs, AI agents, streaming chat; nice to have Node, Supabase, Claude Code. Email in the private daily file.",
    message: "Email sent Nov 13 from Gmail with a CV tailored to the role (text in the private applications file, section 13)",
    shared: "Tailored CV, GitHub and project links · emailed Nov 13"
  },
  {
    id: "wondertree-mobile-app-grant-2026-11-13",
    name: "Usman and Waqas (founders)",
    company: "WonderTree",
    title: "Mobile app build funded by a GSMA AI grant",
    region: "Pakistan · UAE presence · remote or Pakistan to confirm",
    linkedin: "https://www.linkedin.com/in/mwwaqas/",
    status: "Sent",
    angle: "Their grant pays for a new mobile app; he is a mobile dev who shipped two React Native apps to both stores in 4 months",
    researchNote: "GSMA Innovation Fund for Impactful AI grant of up to £250,000, announced Nov 13, 2026 (insideai.news), to build a mobile app for their AR therapy games for children with special needs. No careers page or job-board openings. Email (from their website) in the private daily file.",
    message: "Email sent Nov 13 from Gmail with a CV tailored to the role (text in the private applications file, section 13)",
    shared: "Tailored CV, GitHub and project links · emailed Nov 13"
  },
  {
    id: "cogent-labs-full-stack-2026-11-13",
    name: "Reshail Shoaib",
    company: "Cogent Labs",
    title: "Full Stack Engineer (1–3 yrs)",
    region: "Lahore · Township · on-site",
    linkedin: "https://www.linkedin.com/in/reshail-shoaib/",
    status: "Draft ready",
    angle: "React/Next.js front ends for two AI SaaS products at Boolmind plus LLM API work; Django would be new",
    researchNote: "LinkedIn post by their Talent Acquisition Associate, about 18 h old on Nov 13, 2026, 110 reactions: AI, Python, Django, React, Next.js. Apply via the link in the post; no email published.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "wamo-labs-mern-engineer-2026-11-13",
    name: "Hamza Qadeer",
    company: "Wamo Labs",
    title: "MERN / JS Engineer (1+ yr)",
    region: "Lahore · Johar Town · on-site",
    linkedin: "https://www.linkedin.com/in/hamza-qadeer-2280902ab/",
    status: "Draft ready",
    angle: "MERN in production at Boolmind plus client-facing work (Upwork Top Rated, 100% JSS, 8 contracts) for their focus on communication",
    researchNote: "LinkedIn post by their HR Recruitment Assistant, about 21 h old on Nov 13, 2026, 16 reactions: MongoDB/Express/React/Node, must explain code in client meetings. Apply via the link in the post; no email published.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "broadstone-full-stack-2026-11-13",
    name: "Maryam Faraz",
    company: "Broadstone Technologies",
    title: "Software Engineer (Full Stack), up to 3 yrs",
    region: "Lahore · on-site",
    linkedin: "https://www.linkedin.com/in/maryam-faraz-04b92b212/",
    status: "Draft ready",
    angle: "Can own features end to end: AI SaaS front ends, Node APIs and React Native apps; top of their experience range",
    researchNote: "LinkedIn post by their HR / Talent Acquisition, about 21 h old on Nov 13, 2026, 85 reactions: freshers to 3 yrs; also hiring AI/ML and Python backend. Apply via the link in the post; no email published.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "iwan-books-founders-2026-11-13",
    name: "Mohamed Gamal / Ahmed Sami (CTO)",
    company: "Iwan Books",
    title: "Web + iOS/Android app build after angel round",
    region: "Egypt · remote to confirm",
    linkedin: "",
    status: "Draft ready",
    angle: "React Native for one iOS + Android codebase (Hopn) and AI-Video-Maker for their manuscript-to-video feature",
    researchNote: "Angel round (amount undisclosed), Dealroom, Nov 12, 2026: AI self-publishing platform for Gen Z (Arabic + English); funds go to web and native iOS/Android apps. No website or email found; reach the founders on LinkedIn.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "icosynth-fullstack-2026-11-13",
    name: "Hiring team",
    company: "Icosynth",
    title: "Fullstack Developer (4-day week)",
    region: "Sri Lanka · remote not stated",
    linkedin: "https://www.linkedin.com/company/icosynth/",
    status: "Sent",
    angle: "React/Next.js + Node plus AI/automation (n8n, scheduled AI agents); UTC+5:30 is close to Lahore. Ask about remote first",
    researchNote: "LinkedIn company post, about 2 h old on Nov 13, 2026: React/Next.js, Node/Python, APIs, databases, AI and automation; Monday–Thursday week. Email in the private daily file.",
    message: "Email sent Nov 13 from Gmail with a CV tailored to the role (text in the private applications file, section 13)",
    shared: "Tailored CV, GitHub and project links · emailed Nov 13"
  },
  {
    id: "enfu-solutions-mern-2026-11-13",
    name: "Hiring team",
    company: "Enfu Solutions Pvt Ltd",
    title: "MERN Stack Developer (2 yrs)",
    region: "Lahore · on-site",
    linkedin: "https://www.linkedin.com/company/rozgaar-alert/",
    status: "Draft ready",
    angle: "MERN dashboards and Node + MongoDB APIs from Boolmind",
    researchNote: "Posted by the job page Rozgaar Alert, about 19 h old on Nov 13, 2026: full time, salary open. No email, website or careers page found. Low priority.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "innovex-ai-junior-full-stack-2026-11-13",
    name: "Hiring team",
    company: "Innovex AI",
    title: "Junior Full-Stack Developer",
    region: "UAE · remote or on-site to confirm",
    linkedin: "https://www.linkedin.com/company/innovex-ai/",
    status: "Sent",
    angle: "Their stack (React, Next.js, TypeScript, Node, Supabase, PostgreSQL) matches LenaDena and his Next.js + Supabase work",
    researchNote: "LinkedIn company post, about 23 min old at the first scan on Nov 13, 2026. Email in the private daily file.",
    message: "Email sent Nov 13 from Gmail with a CV tailored to the role (text in the private applications file, section 13)",
    shared: "Tailored CV, GitHub and project links · emailed Nov 13"
  },
  {
    id: "metal-usman-gul-2026-11-13",
    name: "Usman Gul",
    company: "Metal (metal.so)",
    title: "Founder and CEO",
    region: "Pakistan · startup",
    linkedin: "https://www.ycombinator.com/companies/metal-2",
    status: "Draft ready",
    angle: "AI SaaS front ends (Hintsy AI) and Node + MongoDB APIs from Boolmind fit their AI fundraising product",
    researchNote: "$4.5M seed led by a16z Speedrun and Y Combinator, Sep 2026 (ProPakistani). Airlift co-founder. No email published; reach him on LinkedIn or X.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "fin-com-founders-2026-11-13",
    name: "Mustafa Dar / Nabeel Alamgir",
    company: "Fin.com",
    title: "Co-founders",
    region: "Lahore office · cross-border payments",
    linkedin: "",
    status: "Draft ready",
    angle: "Lahore-based engineer with real-time mobile apps (Hopn) and SaaS dashboards (Boolmind)",
    researchNote: "$20M seed led by Expa, closed Aug 2026, announced Sep 2026 (ARY News). Lahore is one of six offices. Only press/sales emails published; reach the founders on LinkedIn.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "laam-arif-iqbal-2026-11-13",
    name: "Arif Iqbal",
    company: "LAAM",
    title: "CEO",
    region: "Lahore · NASTP · e-commerce",
    linkedin: "",
    status: "Draft ready",
    angle: "Next.js performance work (Lighthouse 82 to 100) and LLM features for their AI discovery tools",
    researchNote: "$5.5M seed led by disrupt.com, Jul 2026 (Dealroom). The funds go to AI discovery and logistics tools; 37 openings at laam.peopleforce.io/careers (check for engineering roles).",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "gaps-japan-anil-gyawali-2026-11-14",
    name: "Anil Gyawali",
    company: "GAPS JAPAN",
    title: "CEO",
    region: "Japan · remote not stated (ask) · React Native app",
    linkedin: "https://www.linkedin.com/in/anil-gyawali-440aa387/",
    status: "Draft ready",
    angle: "Only mobile dev who shipped Hopn's two React Native apps to both stores in 4 months; they need an RN app built and released on iOS + Android",
    researchNote: "LinkedIn post by the CEO, about 7 h old on 2026-11-14: looking for a React Native developer to build and release the JOHO PORTAL app (React Native, TypeScript, API integration, App Store + Google Play). The post asks for a DM with app links. No email published.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "aurix-tech-frontend-2026-11-14",
    name: "Hiring team",
    company: "Aurix Tech",
    title: "Frontend Developer (3–6 yrs)",
    region: "Lahore · on-site",
    linkedin: "https://www.linkedin.com/company/lahore-jobs/",
    status: "Sent",
    angle: "3.5 years of React/Next.js front ends (two AI SaaS platforms at Boolmind, Lighthouse 82 to 100 on a client's Next.js site) fits their 3–6 year frontend role",
    researchNote: "Job ad reposted by Lahore Jobs, Pakistan IT Jobs and Job Ads Pakistan on LinkedIn, 17–23 h old on 2026-11-14. Hashtags: React, Next.js, Node, TypeScript, Tailwind, Python/Django; 'global projects'. Also hiring backend (3–6) and a senior architect. Email in the private daily file; aurixtech.com did not load.",
    message: "Applied by email on Nov 17 with a Frontend Developer CV (private applications file, section 28)",
    shared: "Tailored CV, GitHub, LinkedIn · emailed Nov 17"
  },
  {
    id: "la-viral-studio-alexandre-2026-11-14",
    name: "Alexandre (@buildwithalex)",
    company: "La Viral Studio",
    title: "Founder, Chief Vibe Coding Officer",
    region: "Remote · Montreal ideally, open to remote",
    linkedin: "https://x.com/buildwithalex/status/2121335521779524003",
    status: "Draft ready",
    angle: "Their stack is exactly yours (TypeScript, React Native, Next.js, Node.js) and they ship consumer mobile apps and AI products",
    researchNote: "X post, about 7 h old on 2026-11-14: hiring a software engineer, Montreal ideally, open to remote; says 'send me a DM'. Studio builds mobile apps (Flashloop, Buy Beaver), viral web products and AI agents. No email published; careers page on Notion did not render.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "multipolitan-founders-2026-11-14",
    name: "Nirbhay Handa / Lee Smith",
    company: "Multipolitan",
    title: "Founders",
    region: "Remote? · UAE / Singapore / India team · consumer app",
    linkedin: "https://www.linkedin.com/company/multipolitan/",
    status: "Draft ready",
    angle: "Their consumer app launches in December (document expiry alerts, flight tracking); you shipped two React Native apps in 4 months with push and live tracking",
    researchNote: "$2M pre-seed led by EmergentX, 10 Nov 2026 (Wamda). 40+ people across UAE, India, Singapore; plans to expand the team. 1 job on LinkedIn, none in Pakistan. A general contact email is published on their site (in the private daily file).",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "grabrfi-founders-2026-11-14",
    name: "Artem Fedyaev / Daria Rebenok",
    company: "GrabrFi",
    title: "Co-founders",
    region: "Remote? · fintech for people outside the US",
    linkedin: "",
    status: "Draft ready",
    angle: "You are their user (a remote engineer outside the US paid in USD via Upwork) and you build mobile apps and dashboards",
    researchNote: "$6M led by Bling Capital, 13 Nov 2026 (Dealroom). Dollar accounts for people outside the US; 100,000+ accounts; adding business and euro accounts and credit. Top markets Argentina and Nigeria. No email or openings found; site behind a Cloudflare check. Reach the founders on LinkedIn.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "mawsool-founders-2026-11-14",
    name: "Osama Abdelhadi / Oday Ali",
    company: "Mawsool",
    title: "Co-founders",
    region: "Riyadh · remote? (UTC+3)",
    linkedin: "",
    status: "Draft ready",
    angle: "Front end of a LinkedIn recruiting platform and scheduled AI agents at Boolmind match their AI prospecting and lead-generation product",
    researchNote: "Undisclosed pre-seed (Parachute16, THANAWI, angels), 10 Nov 2026 (Wamda). AI-driven B2B sales intelligence; funds go to technology and MENA expansion. No website or email found; reach the founders on LinkedIn.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "sbs-junior-full-stack-2026-11-14",
    name: "Hiring team",
    company: "SBS (sbsol.net)",
    title: "Junior Full Stack Developer (1–2 yrs)",
    region: "Islamabad · on-site likely",
    linkedin: "https://www.linkedin.com/company/sbsdistribution/",
    status: "Sent",
    angle: "React + Node/Express + MongoDB, the Boolmind stack; low priority (junior, Islamabad)",
    researchNote: "Company LinkedIn post, about 15 h old on 2026-11-14, 24 reactions: React, Node/Express, MySQL or MongoDB, REST, Git. Email in the private daily file.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "lahore-fintech-jbutt-frontend-2026-11-15",
    name: "J. Butt (recruiter)",
    company: "Lahore fintech (name not given)",
    title: "Frontend Developer – Fintech (React/TypeScript)",
    region: "Lahore · office",
    linkedin: "https://www.linkedin.com/in/j-butt-1581713b3/",
    status: "Draft ready",
    angle: "React + TypeScript front end with Node/TypeScript backend experience; they also have Backend and Platform (Node.js/TypeScript) openings",
    researchNote: "LinkedIn post by a recruiter, about 2 min old on 2026-11-15, posting on behalf of a Lahore fintech: Frontend (React/TS), Backend and Platform Engineer (Node.js/TS), QA, Graphic Designer. Company not named; contact route (DM) in the private daily file.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "per-diem-react-native-2026-11-15",
    name: "Tomer Molovinsky / Doron Segal",
    company: "Per Diem (YC W21)",
    title: "React Native Engineer",
    region: "Remote · no country restriction listed",
    linkedin: "https://www.ycombinator.com/companies/per-diem/jobs/yTpvIRZ-per-diem-is-expending-and-looking-for-a-react-native-experience-developer",
    status: "Draft ready",
    angle: "RN + Node, store publishing and push notifications for restaurant apps: Hopn's two store apps; stretch because they ask 6+ years",
    researchNote: "YC Work at a Startup job, about 6 days old on 2026-11-15: React Native + Node.js, publish to both stores; USD 60K + equity, US visa not required; 6+ years asked. White-label ordering/rewards apps for restaurants on Square; ~25 people, NYC. Apply on the YC page; no email published.",
    message: "Connection note: Hi Tomer, I saw Per Diem's React Native opening. I built a ride-booking company's two React Native apps with push and real-time features, live on both stores. Open to a chat?",
    shared: "Nothing sent"
  },
  {
    id: "wyxan-react-native-2026-11-15",
    name: "Hiring team",
    company: "Wyxan",
    title: "React Native Developer (3 yrs)",
    region: "Islamabad · on-site (Gulberg Greens)",
    linkedin: "https://infonicai.com/tech-jobs/jobs-in-islamabad/react-native-developer-at-wyxan-islamabad/",
    status: "Draft ready",
    angle: "3 years of RN asked, you have 3.5 with two shipped store apps; downside is Islamabad on-site",
    researchNote: "InfonicAI job post shared on LinkedIn, about 4 h old on 2026-11-15; job posted 15 Nov, deadline 22 Nov 2026; full-time, 9 AM–6 PM. Wyxan is an AI app development agency (Upwork profile: React Native, React, Node/Express, Firebase). Apply through their screening form (link in the private daily file).",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "squatwolf-mobile-developer-2026-11-15",
    name: "Hiring team",
    company: "SQUATWOLF",
    title: "Mobile Application Developer (React Native, 1–3 yrs)",
    region: "Karachi · on-site",
    linkedin: "https://www.linkedin.com/company/apextech-career/",
    status: "Draft ready",
    angle: "High-performance cross-platform RN apps for a consumer brand; your two shipped store apps; low priority (Karachi on-site)",
    researchNote: "Job shared by the ApexTech Career LinkedIn page, about 22 h old on 2026-11-15: React Native, 1–3 years, Karachi on-site. Apply through the job link in that post or SQUATWOLF's careers page; no email published.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "mondrio-founders-2026-11-15",
    name: "Gregor Biljardt / Joep van den Nieuwenhoff",
    company: "Mondrio",
    title: "Founders",
    region: "Amsterdam / San Francisco · remote? (UTC+1)",
    linkedin: "https://mondrio.io",
    status: "Draft ready",
    angle: "They are expanding engineering and AI teams for an agentic B2B pricing platform; you built front ends of 2 AI SaaS platforms with live dashboards and scheduled agents",
    researchNote: "USD 3.75M seed led by Heartcore Capital, 12 Nov 2026 (TheSaaSNews). Pricing Studio + Deal Engine; funds go to engineering/AI teams and US/EU sales. No open roles found (no careers page; none on Greenhouse/Lever/Ashby/Workable). General email in the private daily file.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "careerfly-trading-platform-2026-11-15",
    name: "Careerfly (recruiter)",
    company: "Careerfly (client: unnamed trading platform)",
    title: "Senior Full-Stack Developer",
    region: "Remote · worldwide (Pakistan listed)",
    linkedin: "https://www.linkedin.com/company/careerflyonline/",
    status: "Draft ready",
    angle: "React + TypeScript, WebSockets, React Native/Expo and LLM integration match; stretch on seniority, fintech charting and the Python/FastAPI backend",
    researchNote: "LinkedIn post, about 22 h old on 2026-11-15: trading platform with charting, AI stock research (Gemini, RAG), web + iOS/Android + desktop; React/TS, Python/FastAPI, PostgreSQL, Redis, RN/Expo, Tauri. Recruiter's email in the private daily file; ask the client name and pay first.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "escalo-ai-fullstack-2026-11-16",
    name: "Rania Jawad (poster)",
    company: "Escalo AI",
    title: "FullStack Software Engineer (2+ years)",
    region: "Remote · Pakistan (Islamabad, Rawalpindi, Lahore)",
    linkedin: "https://www.linkedin.com/in/rania-jawad/",
    status: "Sent",
    angle: "Their stack is yours almost line by line (Next.js, React, React Native, TS, Node/Express/Fastify, Postgres/MongoDB, Supabase, Firebase); Hopn + LenaDena show web and mobile ownership",
    researchNote: "LinkedIn post, about 1 h old on 2026-11-16, 13 reactions. Escalo AI (escalo.ai, 11-50 people, HQ Melbourne) wants end-to-end ownership incl. AWS/Docker/server work (be honest about that part). Email written in the post, in the private daily file; subject 'FullStack Engineer'.",
    message: "Email sent Nov 16 from Gmail with a CV tailored to the role (text in the private applications file, section 24)",
    shared: "Tailored CV, Hopn store links, GitHub · emailed Nov 16"
  },
  {
    id: "lomi-labs-senior-fullstack-2026-11-16",
    name: "Hiring team (posts by Yash Makhija, Nafis Reza)",
    company: "Lomi Labs",
    title: "Senior Full-Stack Engineer",
    region: "Remote · USD 3,000–4,500/month",
    linkedin: "https://lomilabs.ai/careers/senior-full-stack-engineer",
    status: "Sent",
    angle: "TypeScript/Node/React/Next.js + MongoDB/Firebase + LLM APIs (Anthropic, OpenAI) match Boolmind and your Claude 101; parallel client projects match your Upwork record",
    researchNote: "X posts of 14 Nov 2026 (2 days old at the scan). Apply by the form on the careers page (CV, GitHub, note on the most interesting system you built); process: take-home, interviews, short trial. Stretch: 'Senior'. General email in the private daily file.",
    message: "Applied through their careers form on Nov 16 (note on Hopn's real-time system; section 24)",
    shared: "Tailored CV, GitHub, LinkedIn, Hopn links · form Nov 16"
  },
  {
    id: "curexa-crewedge-fullstack-2026-11-16",
    name: "Crew Edge (recruiter)",
    company: "Curexa Health (via Crew Edge)",
    title: "Full Stack Developer (2–3 years)",
    region: "Lahore · on-site (Tricon Tower)",
    linkedin: "https://www.linkedin.com/company/crewedge/",
    status: "Sent",
    angle: "React + TypeScript + Node REST + PostgreSQL match; React Native for their tablet/mobile app is your strongest card (Hopn)",
    researchNote: "Crew Edge LinkedIn post, about 1 h old on 2026-11-16, for 'one of the leading pharmaceutical companies in Pakistan' (HR address is at curexa.com.pk). Also asks CI/CD, testing, OWASP, OAuth/SSO. Two emails written in the post, in the private daily file.",
    message: "Email sent Nov 16 to both addresses in the post with a CV tailored to the role (section 24)",
    shared: "Tailored CV, Hopn store links, GitHub · emailed Nov 16"
  },
  {
    id: "8folk-fullstack-2026-11-16",
    name: "Hiring team",
    company: "8Folk",
    title: "Full Stack Developer (1–3 years)",
    region: "Karachi · on-site (ask about remote)",
    linkedin: "https://www.linkedin.com/company/8folk/",
    status: "Sent",
    angle: "Agency building client sites, web apps and dashboards in React/Next.js + Node; your Lighthouse 82→100 Next.js work and Boolmind dashboards fit",
    researchNote: "8Folk LinkedIn post, about 1 h old on 2026-11-16 (React/Next.js, Node.js, SQL, Prisma a plus, WordPress a bonus). On-site in Karachi: ask about remote/hybrid first. Email written in the post, in the private daily file; subject 'Full Stack Developer'.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "toutix-founders-2026-11-16",
    name: "Dillane Wehbe / Daniel Zhang",
    company: "Toutix",
    title: "Co-founders (CEO / CTO)",
    region: "New York / London · remote?",
    linkedin: "https://linkedin.com/company/toutix",
    status: "Draft ready",
    angle: "Their Fan Passport lives inside sports teams' own apps, plus CRM dashboards and an AI assistant: your React Native apps, live dashboards and LLM API work",
    researchNote: "USD 3M seed led by Evolution Equity Partners, 10 Nov 2026 (AlleyWatch, TheSaaSNews). Fan data, sponsor CRM and ticketing for sports clubs; small team. No careers page or open roles found. Only a support inbox is published (in the private daily file): LinkedIn is the better route.",
    message: "Connection note: Hi Dillane, congrats on the seed round. I'm a React Native and React developer in Pakistan with two apps live on both stores. If Toutix needs help on the Fan Passport, let's talk.",
    shared: "Nothing sent"
  },
  {
    id: "nectar-social-lahore-2026-11-16",
    name: "Misbah Uraizee / Farah Uraizee",
    company: "Nectar Social",
    title: "Founders (CEO / co-founder)",
    region: "Lahore engineering hub · Palo Alto HQ",
    linkedin: "https://www.techjuice.pk/nectar-social-30m-series-a-pakistan-lahore-engineering-hub/",
    status: "Draft ready",
    angle: "US AI startup (agents for social listening and commerce) with a Lahore engineering team; they hire React Native engineers and you shipped two RN apps plus AI SaaS front ends",
    researchNote: "USD 30M Series A (TechJuice, about 4 months ago: older than the 7-day window). Lahore engineers work on the same codebase as the Bay Area team. No Lahore role on their Ashby board (US roles only, incl. Mobile React Native) and no published email: reach out on LinkedIn.",
    message: "Connection note: Hi Misbah, I read about Nectar's Lahore engineering hub. I'm a React Native and React developer in Lahore (two apps live on both stores, AI SaaS front ends). Would love to connect.",
    shared: "Nothing sent"
  },
  {
    id: "escalo-connect-2026-11-17",
    name: "Rania Jawad",
    company: "Escalo AI",
    title: "Person behind the job post",
    region: "LinkedIn",
    linkedin: "",
    status: "Draft ready",
    angle: "Follow-up to the application: short connection request",
    researchNote: "Send from LinkedIn with a personal note (200 characters max). Find the person on the job post.",
    message: "Hi Rania, I emailed my CV for the FullStack Engineer role at Escalo AI. Next.js, React Native, Fastify and Supabase are my daily stack, and I'd be glad to connect.",
    shared: "Nothing sent"
  },
  {
    id: "lomi-connect-2026-11-17",
    name: "Yash Makhija",
    company: "Lomi Labs",
    title: "Person behind the job post",
    region: "LinkedIn",
    linkedin: "",
    status: "Draft ready",
    angle: "Follow-up to the application: short connection request",
    researchNote: "Send from LinkedIn with a personal note (200 characters max). Find the person on the job post.",
    message: "Hi Yash, I applied for the Senior Full-Stack Engineer role at Lomi Labs after your post. TypeScript, Next.js, Node and LLM APIs are my daily work. Would love to connect.",
    shared: "Nothing sent"
  },
  {
    id: "curexa-connect-2026-11-17",
    name: "The Crew Edge recruiter who posted it",
    company: "Crew Edge / Curexa Health",
    title: "Person behind the job post",
    region: "LinkedIn",
    linkedin: "",
    status: "Draft ready",
    angle: "Follow-up to the application: short connection request",
    researchNote: "Send from LinkedIn with a personal note (200 characters max). Find the person on the job post.",
    message: "Hi, I applied for the Full Stack Developer role at Curexa Health you posted: React, TypeScript, Node.js, PostgreSQL, plus React Native for the tablet app. Glad to connect.",
    shared: "Nothing sent"
  },
  {
    id: "siliconnexus-connect-2026-11-17",
    name: "Abdullah Ali",
    company: "Silicon Nexus",
    title: "Person behind the job post",
    region: "LinkedIn",
    linkedin: "",
    status: "Draft ready",
    angle: "Follow-up to the application: short connection request",
    researchNote: "Send from LinkedIn with a personal note (200 characters max). Find the person on the job post.",
    message: "Hi Abdullah, thanks for the pre-screening form for the React Native role. I'll send it with an ACK shortly. I built two ride-booking apps live on both stores. Glad to connect.",
    shared: "Nothing sent"
  },
  {
    id: "vogent-connect-2026-11-17",
    name: "The Vogent Labs person who posted the job",
    company: "Vogent Labs",
    title: "Person behind the job post",
    region: "LinkedIn",
    linkedin: "",
    status: "Draft ready",
    angle: "Follow-up to the application: short connection request",
    researchNote: "Send from LinkedIn with a personal note (200 characters max). Find the person on the job post.",
    message: "Hi, I applied for the Part-Time Full Stack Developer role (React, TypeScript, Firebase). I built and maintain two live ride-booking apps. Would be glad to connect.",
    shared: "Nothing sent"
  },
  {
    id: "bisviews-connect-2026-11-17",
    name: "The Bisviews poster",
    company: "Bisviews",
    title: "Person behind the job post",
    region: "LinkedIn",
    linkedin: "",
    status: "Draft ready",
    angle: "Follow-up to the application: short connection request",
    researchNote: "Send from LinkedIn with a personal note (200 characters max). Find the person on the job post.",
    message: "Hi, I applied for the Senior Frontend Engineer contract at Bisviews. React, Next.js, TypeScript, TanStack Query and Zod are my daily tools. Happy to connect.",
    shared: "Nothing sent"
  },
  {
    id: "cloutara-connect-2026-11-17",
    name: "The Cloutara founder who posted",
    company: "Cloutara",
    title: "Person behind the job post",
    region: "LinkedIn",
    linkedin: "",
    status: "Draft ready",
    angle: "Follow-up to the application: short connection request",
    researchNote: "Send from LinkedIn with a personal note (200 characters max). Find the person on the job post.",
    message: "Hi, I emailed about building Cloutara's new website. I'm a Next.js developer in Lahore and would be glad to share ideas for a gaming creator agency site. Let's connect.",
    shared: "Nothing sent"
  },
  {
    id: "noustiq-connect-2026-11-17",
    name: "The Noustiq poster",
    company: "Noustiq",
    title: "Person behind the job post",
    region: "LinkedIn",
    linkedin: "",
    status: "Draft ready",
    angle: "Follow-up to the application: short connection request",
    researchNote: "Send from LinkedIn with a personal note (200 characters max). Find the person on the job post.",
    message: "Hi, I applied for the Full Stack Developer role at Noustiq. I build React and Next.js apps, Node.js APIs and AI agents. Would be glad to connect.",
    shared: "Nothing sent"
  },
  {
    id: "thirdmile-connect-2026-11-17",
    name: "The Third Mile Labs poster",
    company: "Third Mile Labs",
    title: "Person behind the job post",
    region: "LinkedIn",
    linkedin: "",
    status: "Draft ready",
    angle: "Follow-up to the application: short connection request",
    researchNote: "Send from LinkedIn with a personal note (200 characters max). Find the person on the job post.",
    message: "Hi, I applied for the React Native Developer role at Third Mile Labs. I built two ride-booking apps that are live on the App Store and Google Play. Glad to connect.",
    shared: "Nothing sent"
  },
  {
    id: "trustedtrucks-connect-2026-11-17",
    name: "The TrustedTrucks poster",
    company: "TrustedTrucks",
    title: "Person behind the job post",
    region: "LinkedIn",
    linkedin: "",
    status: "Draft ready",
    angle: "Follow-up to the application: short connection request",
    researchNote: "Send from LinkedIn with a personal note (200 characters max). Find the person on the job post.",
    message: "Hi, I applied for the Senior Frontend role. Your jobs@ inbox was full, so I resent it to support@. React, Next.js, TypeScript and live map tracking. Glad to connect.",
    shared: "Nothing sent"
  },
  {
    id: "proto-connect-2026-11-17",
    name: "A Proto founder or engineering lead",
    company: "Proto",
    title: "Person behind the job post",
    region: "LinkedIn",
    linkedin: "",
    status: "Draft ready",
    angle: "Follow-up to the application: short connection request",
    researchNote: "Send from LinkedIn with a personal note (200 characters max). Find the person on the job post.",
    message: "Hi, I applied for the Product Engineer role at Proto. I build AI product features in React, TypeScript and Node.js and I'm based in Lahore. Would love to connect.",
    shared: "Nothing sent"
  },
  {
    id: "fb-web-app-developer-whatsapp-2026-11-17",
    name: "Poster of the Facebook post",
    company: "Unnamed (web and app development project)",
    title: "Looking for an expert web and app developer",
    region: "WhatsApp (number in the post and the private log)",
    linkedin: "",
    status: "Draft ready",
    angle: "Websites, web platforms and Android/iOS apps: Hopn apps plus React/Next.js web work",
    researchNote: "Facebook post, 102 reactions, 137 comments. Contact by WhatsApp only.",
    message: "Assalam o Alaikum, I saw your post looking for an expert web and app developer. I'm Huzaifa, a developer in Lahore with 3.5 years in React, Next.js, Node.js and React Native...",
    shared: "Nothing sent"
  },
  {
    id: "guardara-ai-founding-product-engineer-2026-11-17",
    name: "Owen L.",
    company: "Guardara AI",
    title: "Founder & CEO (hiring a Founding Product Engineer)",
    region: "Remote · full-time",
    linkedin: "https://www.linkedin.com/in/owenlu88/",
    status: "Sent",
    angle: "Founding role building dashboards to backend end to end, React and AI/LLM a plus: your AI SaaS front ends, live dashboards and Node APIs at Boolmind",
    researchNote: "LinkedIn post, 17 Nov 2026 (about 7 h old at scan, 3 reactions). Cloud-security and compliance platform (AWS/Azure/GCP) with AI governance; guardara.ai. Must-haves also include hands-on AWS/Azure. Email in the private daily file.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "buggcy-mern-developer-2026-11-17",
    name: "Hiring team",
    company: "Buggcy",
    title: "Mid-Level MERN Stack Developer (2–4 yrs)",
    region: "Lahore · Park View City, remote then on-site",
    linkedin: "https://www.linkedin.com/company/buggcy/",
    status: "Sent",
    angle: "Lahore team that builds Next.js/Node/MongoDB and React Native products for Canada/US clients: your MERN + AI SaaS work and Hopn's real-time apps",
    researchNote: "LinkedIn company post, 17 Nov 2026 (about 1 h old at scan, 9 reactions). Apply on buggcy.com/careers by 30 Nov 2026; a Front-end React Developer (2+ yrs) role is open too. Website email in the private daily file.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "dekode-global-full-stack-2026-11-17",
    name: "Hiring team",
    company: "DEKODE GLOBAL",
    title: "Full Stack Software Engineer (3–5 yrs)",
    region: "Remote · full-time",
    linkedin: "https://www.linkedin.com/company/dekodeglobal/",
    status: "Sent",
    angle: "React + Node.js consultancy building web and mobile apps for Australian start-ups; Claude Code / AI-assisted work is a plus: your Claude 101 certificate and LLM work",
    researchNote: "LinkedIn company post, 17 Nov 2026 (about 1 h old at scan). AI strategy and custom software (dekodeglobal.com); asks for stack, experience and notice period. Testing/TDD and CI/CD are on their list. Email in the private daily file.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "mumtaz-tharani-rn-sleep-app-2026-11-17",
    name: "Mumtaz Tharani",
    company: "Wearable sleep-tracking app (project)",
    title: "Looking for a React Native developer",
    region: "Remote · project, rate-based",
    linkedin: "https://www.linkedin.com/in/mumtaz-tharani-9340a3450/",
    status: "Draft ready",
    angle: "React Native + TypeScript app that turns sleep data into charts: Hopn's two store apps and your Boolmind dashboards",
    researchNote: "LinkedIn post, 17 Nov 2026 (about 2 h old at scan). Asks for a DM with app examples, experience, availability and rate. BLE / device SDK is a strong plus. No email published.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "zamir-khotov-senior-frontend-2026-11-17",
    name: "Zamir Khotov",
    company: "Unnamed developer tool (code-review findings)",
    title: "Senior Frontend Engineer",
    region: "Remote · worldwide",
    linkedin: "https://x.com/ZamDeveloper/status/2122370237924298788",
    status: "Draft ready",
    angle: "React/TypeScript/TanStack frontend for a dev tool: your Lighthouse 82 to 100 Next.js job and repocards on npm",
    researchNote: "X post, 16 Nov 2026 (about 12 h old at scan, ~1K views). Company not named: ask in a reply or DM. Stretch: senior-level ownership. No email published.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "hatz-ai-founders-2026-11-17",
    name: "Jimmy Hatzell / Aidan Kehoe",
    company: "Hatz AI",
    title: "Co-founders (CEO / co-founder)",
    region: "US · remote policy not stated",
    linkedin: "https://linkedin.com/company/hatz-ai",
    status: "Draft ready",
    angle: "AI platform for small businesses with chat and shared client Spaces, hiring engineers after a Series A: your AI SaaS front ends, WebSockets chat and LLM API work",
    researchNote: "USD 24M Series A led by Nadia Partners, 12 Nov 2026 (Channel Insider, SiliconANGLE); about 35 people; sold through IT service providers. No job board or email found; LinkedIn is the route.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "muqadas-fatima-uae-fintech-roles",
    name: "Muqadas Fatima (recruiter)",
    company: "Undisclosed fintech (UAE clients, via Muqadas Fatima)",
    title: "Full-Stack / Mobile Developer and Frontend / Full-Stack Developer (banking portal)",
    region: "Pakistan · Remote / Hybrid (full-time, 4+ yrs asked)",
    linkedin: "https://www.linkedin.com/in/muqadasfatima18/",
    status: "Draft ready",
    angle: "Two fintech roles (digital gold wallet app, corporate banking portal) asking for React + TypeScript and React Native with apps live on the stores: your Hopn passenger and driver apps and Boolmind dashboards match; you are 0.5 year under the 4+ asked",
    researchNote: "Two LinkedIn posts by recruiter Muqadas Fatima, 13–14 h old on 18 Nov 2026 (34 and 20 reactions). Client not named (digital banking and fintech for UAE clients). Email in the post: email in the private daily file (the post asks for a specific subject line per role).",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "roshelle-powell-golf-app-rn",
    name: "Roshelle Powell",
    company: "Golf mobile app (freelance project)",
    title: "Independent Assistant AI Engineer, hiring a React Native developer",
    region: "Remote · India or Pakistan welcome · freelance / part-time / long-term",
    linkedin: "https://www.linkedin.com/in/roshelle-powell-68722a331/",
    status: "Draft ready",
    angle: "React Native developer for a golf app (iOS and Android, REST APIs, Firebase; GPS, maps and sports apps a plus): your Hopn live maps, real-time chat and push notifications fit",
    researchNote: "LinkedIn post about 1 h old on 18 Nov 2026 (2 reactions, 3 comments). Developers in India or Pakistan are encouraged to apply. No email: the post asks for a DM with resume, portfolio, React Native projects and an expected hourly rate. Freelance, not salaried; end client not named.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "hina-sharma-techvedassys-freelance-react",
    name: "Hina Sharma (recruiter)",
    company: "Techvedassys (client not named)",
    title: "Frontend / Senior Frontend Developer (ReactJS / NextJS), freelance",
    region: "Remote (anywhere) · freelance · 10 AM–6 PM, time zone not stated",
    linkedin: "",
    status: "Draft ready",
    angle: "Position 1 asks 3–6 years of frontend with 1+ year of ReactJS: your Next.js App Router, TypeScript and the Lighthouse 82 to 100 result match; React Native is a listed nice-to-have",
    researchNote: "LinkedIn post by IT recruiter Hina Sharma, about 18 min old on 18 Nov 2026; 2 openings, engagement is freelancing. Email in the post: email in the private daily file. Ask the client name, rate and the time zone of the working hours.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "ledgerline-forward-deployed-engineer",
    name: "Vaibhav Goyal",
    company: "Ledgerline",
    title: "Founder at QuaggaLabs, hiring a Forward Deployed Engineer",
    region: "Remote per the post, but also on-site with enterprise finance teams (ask where)",
    linkedin: "https://www.linkedin.com/in/vaibhavgoyal11/",
    status: "Draft ready",
    angle: "AI agents for finance teams (invoices, payment matching, reconciliation) needing Python/TypeScript, APIs and integrations: your Boolmind scheduled AI agents, Node REST APIs and n8n workflows match",
    researchNote: "LinkedIn post about 35 min old on 18 Nov 2026 (4 reactions). Connects agents to ERPs, bank feeds, inboxes and portals; no years stated. The post says Remote but also on-site with customers: ask. Email in the post: email in the private daily file.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "moneykeel-founding-product-engineer",
    name: "MoneyKeel founding team",
    company: "MoneyKeel",
    title: "Founding Senior Product Engineer (React Native and AI-native workflows)",
    region: "Seattle company (2–10 people) · remote policy not stated",
    linkedin: "https://www.linkedin.com/company/amoneykeel/",
    status: "Draft ready",
    angle: "Zero-knowledge personal finance iOS app in a 6-week launch sprint; role owns the mobile product and a 111k+ line TypeScript codebase: your React Native shipping at Hopn and TypeScript fit, but it is a Senior title (stretch)",
    researchNote: "LinkedIn company post about 7 h old on 18 Nov 2026 (1 reaction); same text posted by Palak J. (Builder / Board Member / CFO / COO). No email; apply links are inside the post. Ask about location, remote policy and pay first.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "unicentral-education-full-stack-karachi",
    name: "Hiring team",
    company: "UniCentral Education",
    title: "Full Stack Engineer",
    region: "Karachi, Pakistan · remote or on-site not stated",
    linkedin: "",
    status: "Draft ready",
    angle: "Pakistan full-stack role on scalable applications (no stack or years stated): lowest priority, ask whether remote or hybrid works from Lahore",
    researchNote: "LinkedIn post by AbdulAziz Faisal Tungekar (1st-degree connection), about 12 h old on 18 Nov 2026 (10 reactions), also reposted by Tech Jobs Pakistan; apply through the LinkedIn job link in the post. No email published.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "end-close-founders",
    name: "Sean Bolton / David Newell",
    company: "End Close",
    title: "CEO and CTO (founders)",
    region: "San Francisco · YC W26 · remote policy not stated",
    linkedin: "https://endclose.com/",
    status: "Draft ready",
    angle: "AI agents that resolve payment-reconciliation exceptions with an auditable matching engine; a team of 2 with fresh seed money: your Boolmind dashboards and scheduled AI agents match a staff-facing review UI",
    researchNote: "USD 3.5M seed, 17 Nov 2026 (Dealroom); Foundation Capital, Y Combinator, Liquid 2 Ventures, Sunflower Capital. CTO David Newell led PostHog's error tracking. 0 open jobs on YC and the job boards, so a cold note. No email published; routes are the demo-booking page, the support page and the founders on LinkedIn.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "pedestal-ai-founders",
    name: "Raj Aggarwal",
    company: "Pedestal AI",
    title: "CEO",
    region: "Boston (per site footer) · remote policy not stated",
    linkedin: "https://www.pedestal.ai/",
    status: "Draft ready",
    angle: "Agentic AI for supply chains (agents calling customers before delivery cut missed deliveries 20% in one deployment); the seed money goes to product and engineering: your AI agent and dashboard work at Boolmind",
    researchNote: "USD 4.7M seed led by Eclipse (RRE, Converge VC, Timescale Ventures, VitalStage), 17 Nov 2026 (TechCrunch, Dealroom). No careers page, no job board and no email; the site only offers a demo booking. Route: the CEO on LinkedIn.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "accountable-founders",
    name: "Noah Kerner / Jeff Cruttenden",
    company: "Accountable (accountableusa.com)",
    title: "Co-founders (CEO / co-founder)",
    region: "New York · remote policy not stated",
    linkedin: "https://accountableusa.com/",
    status: "Draft ready",
    angle: "Consumer tax-filing app launching January 2027 by the Acorns founders, with funding to expand the team: your two-consumer-apps-in-4-months record at Hopn and mobile/web front-end work",
    researchNote: "USD 20M seed led by Acrew Capital and M13, 16 Nov 2026 (TheSaaSNews). No careers page or open roles found; only general addresses are published on the site (not for hiring); the founders on LinkedIn are the route. Not the HIPAA startup also called Accountable.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "dreamteam-forward-deployed-engineer",
    name: "Anand Venkatraman / Ramesh Parthasarathy",
    company: "Dreamteam (dreamteam.ai)",
    title: "Co-founder and CEO / co-founder and CTO",
    region: "San Francisco, engineering in Chennai · roles on-site Chennai or SF remote",
    linkedin: "https://www.dreamteam.ai/about#open-roles",
    status: "Draft ready",
    angle: "AI-native CRM with a shared Company Brain, four agents and natural-language Magic Apps: your LLM API and agent work; stretch because the engineering roles are Chennai on-site or SF-based",
    researchNote: "USD 53M across a seed (Together Fund) and a Series A (Accel), 16 Nov 2026 (TechCrunch); 35+ people. Open roles (Member of Technical Staff, Forward Deployed Engineer) listed on the site's About page and applied through its careers portal. No email published.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "sysgyte-technologies-frontend-real-time",
    name: "Hiring team (post by Scalable Talent Nigeria)",
    company: "Sysgyte Technologies",
    title: "Frontend Developer / Engineer, real-time data and API integration",
    region: "Remote · contract · country of the company not stated",
    linkedin: "https://www.linkedin.com/company/scalable-talent-9ja/",
    status: "Draft ready",
    angle: "Real-time dashboards, WebSockets and REST integration in React with Tailwind and Redux/Zustand: Boolmind live dashboards and Hopn real-time chat; 3.5 years against their minimum of 3",
    researchNote: "LinkedIn post by the recruitment page Scalable Talent Nigeria, about 5 h old on 19 Nov 2026, deadline 9 Dec 2026; the application email is written in the post (email in the private daily file). Pay and whether Pakistan is allowed are not stated: ask. The company website did not load during the scan.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "flatgigs-senior-react-native-contract",
    name: "Hiring team",
    company: "Flatgigs",
    title: "Senior React Native Developer (Remote, contract)",
    region: "Remote · Pakistan listed",
    linkedin: "https://apply.workable.com/j/4F290B09C1",
    status: "Draft ready",
    angle: "React Native + Expo + TypeScript app for frontline staff: Hopn Passenger and Driver apps shipped to both stores, push notifications; stretch because they ask for 4+ years of mobile and offline-first sync plus Microsoft Entra ID sign-in",
    researchNote: "Workable posting published 18 Nov 2026 (RemoteYeah repost on LinkedIn, about 3 h old on 19 Nov); apply through the Workable form, no email published. End client described only as an enterprise operations platform. Needs 4+ years mobile (2+ React Native), offline-first SQLite sync, MSAL/OAuth/OIDC, FCM/APNs.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "ihsan-founding-messenger-engineer",
    name: "Hiring team (listing shared by Allweb3jobs)",
    company: "Ihsan (Ihsan Connect)",
    title: "Founding Senior Messenger Engineer",
    region: "Remote · global · full-time",
    linkedin: "https://x.com/crypto_vazima/status/2123065578571116627",
    status: "Draft ready",
    angle: "Real-time messaging in React Native + TypeScript with WebSockets and push: Hopn real-time chat and notifications; stretch because the role is senior and asks for E2EE and WebRTC",
    researchNote: "X post by the job-sharing account Allweb3jobs, about 12 h old on 19 Nov 2026, 275 views; stated pay USD 120K-180K a year; apply on the cryptojobslist listing (https://cryptojobslist.com/jobs/founding-cto-messenger-stablecoin-remote-at-ihsan, blocked my fetch). No email published; the poster does not verify jobs, so check Ihsan's own site first.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "unsiloed-ai-founders",
    name: "Aman Mishra / Adnan Abbas",
    company: "Unsiloed AI",
    title: "Co-founder and CEO / co-founder and CTO",
    region: "San Francisco · Founding Software Engineer (backend and infrastructure) listed; remote not stated",
    linkedin: "https://www.linkedin.com/company/unsiloed-ai",
    status: "Draft ready",
    angle: "API that turns PDFs, DOCX and tables into structured Markdown/JSON for LLM agents: your Node + LLM API work and AI agents at Boolmind; honest gap: their open role is backend/infrastructure",
    researchNote: "USD 7.5M seed led by Felicis (YC, Orange Collective), reported 18 Nov 2026 (TechCrunch); 7 people, funds to hire researchers and engineers. Founders' email is published on their YC page (email in the private daily file). Open role on YC: Founding Software Engineer, Backend and Infrastructure, San Francisco; ask about remote.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "perry-ai-founders",
    name: "Shashwat Patel / Vaneesa Agrawal",
    company: "Perry AI",
    title: "Co-founder and CEO / co-founder and CPO",
    region: "London · no role listed",
    linkedin: "https://useperry.com",
    status: "Draft ready",
    angle: "AI legal operating system for private capital funds and law firms: your LLM API work, scheduled AI agents and React dashboards; low priority because no role is listed",
    researchNote: "USD 2.2M seed led by Haatch (Antler, Syncorp, Araya), 18 Nov 2026 (TheSaaSNews). No email published; the site has a Careers link and a Calendly demo link only, and the Workable board is empty. Route: the founders on LinkedIn.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "skyware-it-solutions-full-stack",
    name: "Hiring team",
    company: "Skyware IT Solutions",
    title: "Mid-Level Full Stack Developer",
    region: "Peshawar-based company (US and Pakistan markets) · role location not stated, ask about remote",
    linkedin: "https://www.linkedin.com/company/skyware-it-solutions-private-limited/",
    status: "Sent",
    angle: "React.js, Next.js, Node.js, PostgreSQL and Flutter stack: the first four are your daily stack, Flutter is the gap; end-to-end web and mobile for real projects matches Hopn and Boolmind",
    researchNote: "Company post on LinkedIn about 1 h old at the scan on 20 Nov 2026, 3 reactions. IoT / smart-hotel and custom software company, 11–50 employees; skywareit.com did not load. Email written in the post (email in the private daily file). City, remote or on-site and pay are not stated.",
    message: "Emailed on Dec 23; follow-up sent on Jan 1.",
    shared: "Full Stack CV"
  },
  {
    id: "u-devs-technical-lead",
    name: "Mehmood Shah (poster, Sr. HR Executive)",
    company: "U DEVS (SMC-Private) Limited",
    title: "Technical Lead (remote, paid in USD, 3–6 years)",
    region: "Remote · Pakistan company · full-time after a 2-month probation",
    linkedin: "https://www.linkedin.com/in/mehmood-shah-5ab9a3149/",
    status: "Draft ready",
    angle: "Stretch because it is a lead role (mentoring a team): your Node.js, REST APIs, MongoDB, LLM API work and scheduled AI agents match the AI-product side; you were Hopn's only mobile developer",
    researchNote: "LinkedIn post by Mehmood Shah about 1 h old on 20 Nov 2026 (the same text on job pages about 18 h). No email; apply form on hrpostingpartner.com via the post link. Nothing found about U DEVS itself: look the company up first (probation, 'training provided' wording looks like outsourcing).",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "savoir-founding-engineer",
    name: "Jacqueline Minor",
    company: "Savoir",
    title: "Founder (Columbia MBA '27 candidate)",
    region: "US founder · Founding Engineer, remote or on-site not stated",
    linkedin: "https://www.linkedin.com/in/jacqueline-minor-7859a9187/",
    status: "Draft ready",
    angle: "Founding Engineer for a live style app (Next.js + iOS, Python, Supabase/pgvector, agent pipelines): Next.js/TypeScript/Supabase and a tiny-team production record match; Python, queues and infrastructure are the gaps",
    researchNote: "LinkedIn post about 11 h old on 20 Nov 2026, 12 reactions; the app is live in the US App Store with a waitlist (www.savoir.style). No email: the post says to message her on LinkedIn. Pay, equity, location and years not stated; stretch.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "each-labs-product-engineer",
    name: "Eftal Yurtseven / Canberk Sinangil",
    company: "each::labs",
    title: "Co-founders",
    region: "Remote (GMT+0 to GMT+4; Pakistan is GMT+5, ask) · London, Ankara and Istanbul postings",
    linkedin: "https://www.linkedin.com/company/eachlabs",
    status: "Draft ready",
    angle: "Product Engineer (AI-native full stack: Go, React, TypeScript, PostgreSQL, coding agents): React, TypeScript and PostgreSQL match, Go does not; Claude 101 certificate, repocards and AI-Video-Maker show AI-native building",
    researchNote: "USD 7M seed co-led by Revo Capital and EBRD, 18 Nov 2026 (TheSaaSNews). Platform that orchestrates 600+ generative media models behind one API; 10–50 people. Open roles on https://eachlabs.hrpanda.co/ (Product Engineer remote London/Ankara/Istanbul; Full Stack Engineer Istanbul remote). No email published; apply through the board.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "voyage-labs-founders",
    name: "Manik Gupta / Yogesh Jain",
    company: "Voyage Labs",
    title: "Founder and CEO / CTO",
    region: "San Francisco · no role listed, remote not stated",
    linkedin: "https://voyagelabs.ai",
    status: "Draft ready",
    angle: "Atlas, an AI trip-planning web app with agent 'experts': your React/Next.js front ends, LLM API work and live chat at Hopn match; they plan to grow the engineering team but list no role",
    researchNote: "USD 12M seed led by Kleiner Perkins (SignalFire, SV Angel), 18 Nov 2026 (TheSaaSNews); funds to grow the engineering team. No careers page or job-board openings found; only a support inbox and a contact form are published. Route: the founders on LinkedIn.",
    message: "Not drafted: write 4–5 lines in your own words (see angle)",
    shared: "Nothing sent"
  },
  {
    id: "uplift-ai-founders",
    name: "Hammad Malik / Zaid Qureshi",
    company: "Uplift AI",
    title: "Co-founder and CEO / co-founder and CTO",
    region: "San Francisco and Lahore · no role listed",
    linkedin: "https://www.linkedin.com/company/upliftai",
    status: "Sent",
    angle: "Urdu voice AI for Pakistan with a Lahore link: your React/Next.js and Node API work fits their studio, developer API and calling dashboard; very small team, so name one thing you could build",
    researchNote: "USD 3.5M seed announced 30 Jan 2026 (Dawn), so OUTSIDE the 7-day window; kept because it is Pakistan-linked (YC S25, team of 3, site says made in San Francisco and Lahore). Email published on their website (email in the private daily file). No jobs on the YC page.",
    message: "Emailed on Dec 23; follow-up sent on Jan 1.",
    shared: "Full Stack CV"
  },
  { id: "ai-huddleup-ai-engineer-2026-11-21", name: "Syeda Roha Ali (HR)", company: "HuddleUp AI", title: "AI Engineer (AI Agents & Automation)", region: "Remote · Pakistan · 0–2 yrs", linkedin: "https://www.linkedin.com/in/syeda-roha-ali-788b30339/", status: "Draft ready", angle: "Best fit: n8n, OpenAI API, JavaScript, REST/webhooks and AI agents are already in your work.", researchNote: "LinkedIn post, ~19 Nov 2026. AI agents and WhatsApp assistants for UAE clients; n8n/Make/Zapier, RAG, function calling. Fresh grads and 0–2 yrs welcome; GitHub valued. Apply by DM with CV + GitHub (no email in the post).", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering" },
  { id: "ai-nolyth-associate-ai-ml-2026-11-21", name: "Hiring team", company: "Nolyth", title: "Associate AI/ML Engineer", region: "Lahore · Johar Town · On-site · 0–1 yr", linkedin: "", status: "Draft ready", angle: "Entry level in Lahore: LLMs, RAG, embeddings, AI agents; your LLM product work counts.", researchNote: "LinkedIn post (Opportunity Seekers), ~19 Nov 2026. Wants Python + OOP, ML/DL fundamentals, LLMs, RAG, embeddings, FastAPI, SQL, Git; LangChain/LangGraph a plus. Gap: Python and ML fundamentals. Email in the private list.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering" },
  { id: "ai-victreat-agentic-ai-2026-11-21", name: "Hiring team", company: "Victreat Health Tech", title: "Agentic AI Engineer", region: "Islamabad · NSTP NUST · On-site · Mid-level", linkedin: "", status: "Draft ready", angle: "Agentic AI, RAG and multi-agent systems for healthcare; matches your scheduled-agent work.", researchNote: "LinkedIn post (Pakistan IT Jobs), 20 Nov 2026. Python, RAG, vector search, multi-agent systems, tool calling, Neo4j knowledge graphs. Gaps: mid-level, Python, Neo4j; needs a move to Islamabad. Email in the private list.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering" },
  { id: "ai-axiom-world-ml-ai-2026-11-21", name: "Fatima Jannat (HR, 1st-degree)", company: "Axiom World", title: "ML/AI Engineer (1–2 yrs)", region: "Lahore · On-site · 3 PM–12 AM", linkedin: "https://lnkd.in/dB4UJ6vX", status: "Draft ready", angle: "Lahore, 1–2 yrs; LangChain/LangGraph and FastAPI side fits, and the recruiter is a 1st-degree connection.", researchNote: "LinkedIn post, 20 Nov 2026 (theaxiomworld.com). Python, Pandas, NumPy, scikit-learn, TensorFlow/PyTorch, HuggingFace, LangChain, LangGraph, LlamaIndex, FastAPI, AWS. Gap: classical ML. Apply link only (no email); can also message Fatima.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering" },
  { id: "ai-silicon-nexus-ai-ml-2026-11-21", name: "Abdullah Ali (HR)", company: "Silicon Nexus", title: "AI/ML Engineer", region: "Lahore · Night shift 11:30 PM–8:30 AM", linkedin: "https://lnkd.in/d9Dve9RX", status: "Draft ready", angle: "You are already in their React Native process; mention interest in the AI/ML role too.", researchNote: "LinkedIn post (Pakistan IT Jobs), 20 Nov 2026. 'Relevant professional experience'; night shift. Careers email in the private list (same as the RN application).", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering" },
  { id: "ai-fullstack-go-ts-2026-11-21", name: "Hiring team", company: "FullStack", title: "Full Stack AI Engineer (Go & TypeScript)", region: "Remote · Pakistan", linkedin: "https://lnkd.in/eCP5wSM4", status: "Draft ready", angle: "Remote from Pakistan; TypeScript and full-stack fit, Go is the gap.", researchNote: "Posted by ApexTech Career, 20 Nov 2026. Go, TypeScript, full-stack, AI engineering; pay not stated. Apply link only (no email). Already on your to-do as 'FullStack (LinkedIn)'.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering" },
  { id: "ai-devno-sol-genai-2026-11-21", name: "Hiring team", company: "Devno Sol", title: "Generative AI Engineer (Python & Data Engineering)", region: "Lahore · Johar Town · On-site · 3+ yrs", linkedin: "", status: "Draft ready", angle: "Stretch: RAG pipelines and LLM apps fit, but it is Python data-engineering heavy.", researchNote: "LinkedIn post, 20 Nov 2026. RAG end to end, ETL/ELT, embeddings, FastAPI/Django, PySpark or Azure Databricks, local LLM workflows. Gaps: Python data engineering, PySpark. Email in the private list.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering" },
  { id: "ai-alpha-it-jr-ai-ml-2026-11-21", name: "Shiva S (recruiter)", company: "Alpha IT Technologies LLC", title: "Jr. AI/ML Engineer (contract)", region: "Location: 'open to suitable candidates' (check)", linkedin: "", status: "Draft ready", angle: "Check eligibility first: a US staffing LLC, contract, ML/DL heavy.", researchNote: "LinkedIn post, 20–21 Nov 2026. Python, ML/DL, TensorFlow/PyTorch, LLMs, RAG, vector DBs, FastAPI, cloud. Immediate joiners. Confirm they accept candidates in Pakistan before emailing. Email in the private list.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering" },
  { id: "ai-ai-innovate-junior-2026-11-21", name: "Hiring team", company: "AI-innovate", title: "Junior AI Software Engineer (computer vision)", region: "Location not stated (check)", linkedin: "", status: "Draft ready", angle: "Junior role, but computer vision (OpenCV, PyTorch) for factory inspection is a gap.", researchNote: "LinkedIn company post, 20 Nov 2026. Python, computer vision, ML fundamentals, OpenCV/PyTorch, testing. Check the location before emailing. Email in the private list.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering" },
  { id: "ai-shackleton-junior-2026-11-21", name: "People team", company: "Shackleton", title: "Junior AI Engineer", region: "Cape Town · Hybrid · South African citizens only", linkedin: "", status: "Not a fit", angle: "Not eligible: South African citizens only.", researchNote: "Post you shared on 21 Nov 2026. Wants CV + a few lines on something you built with AI, what surprised you, and why. Kept only as a reference for the kind of note AI teams ask for.", message: "Not eligible (ZA citizens only): do not email.", shared: "Nothing sent", track: "ai-engineering" },
  {id: "ai-spring-digital-llm-fullstack-2026-11-21", name: "Hiring team (via Recruit AI)", company: "Spring Digital", title: "AI Software Engineer – Full-Stack with LLMs", region: "Remote · Pakistan · 3+ yrs", linkedin: "https://www.linkedin.com/jobs/view/4492917371", status: "Draft ready", angle: "Closest stack match: TypeScript, Supabase, Vercel, Claude/OpenAI tool calling, RAG, dashboards.", researchNote: "LinkedIn job, 20 Nov 2026, 200+ applicants. Also wants AI video tools (Runway, Sora) and n8n/Hono. External apply link, no email.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering"},
  {id: "ai-coreframe-foundry-2026-11-21", name: "Hiring team", company: "Coreframe Labs", title: "AI Engineer (Microsoft Foundry), contract ×3", region: "Remote · Pakistan · Entry level", linkedin: "https://www.linkedin.com/jobs/view/4491608941", status: "Draft ready", angle: "Node.js/TypeScript, React and LLM apps (agents, RAG); entry level and remote.", researchNote: "LinkedIn Easy Apply, 19 Nov 2026, 200+ applicants. Gap: Azure Foundry / Azure OpenAI. Start immediately.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering"},
  {id: "ai-dbs-solutions-fde-2026-11-21", name: "HR", company: "DBS Solutions", title: "AI / Forward Deployed Engineer", region: "Lahore · on-site/hybrid/remote · 5 yrs asked", linkedin: "https://www.linkedin.com/jobs/view/4491912230", status: "Draft ready", angle: "LLM apps, conversational agents, client-facing delivery; they want GitHub repos and AI demos.", researchNote: "LinkedIn job, 20 Nov 2026, 200+ applicants. Asks 5 years (you have 3.5); voice/vision emphasis. Email in the private list.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering"},
  {id: "ai-elite-it-team-2026-11-21", name: "Hiring team", company: "Elite IT Team", title: "AI Engineer (1–3 yrs)", region: "Remote · Pakistan · PKR 110–150k", linkedin: "https://www.linkedin.com/jobs/view/4491697901", status: "Draft ready", angle: "Lists Node.js, React, TypeScript, LLM agents, PostgreSQL/MongoDB.", researchNote: "LinkedIn job, 20 Nov 2026, 200+ applicants. Core is Python/FastAPI/LangChain plus computer vision. External apply.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering"},
  {id: "ai-lumovy-agentic-2026-11-21", name: "Hiring team", company: "Lumovy Technology Solutions", title: "Agentic AI Engineer", region: "Lahore · 3–5 yrs Python", linkedin: "https://www.linkedin.com/jobs/view/4493220922", status: "Draft ready", angle: "LLM tool calling, agents, OAuth integrations.", researchNote: "LinkedIn job, 21 Nov 2026, 53 applicants. Python-first (3–5 yrs). External apply.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering"},
  {id: "ai-vexonix-ai-ml-engineer-2026-11-22", name: "Muhammad Tousif Shah", company: "Vexonix AI", title: "AI / ML Engineer", region: "Pakistan-based · check location", linkedin: "https://www.linkedin.com/in/muhammad-tousif-shah-90a5b4451/", status: "Draft ready", angle: "Custom AI apps, chatbots and automation for global clients; fits LLM APIs, n8n, agents.", researchNote: "LinkedIn post, 21 Nov 2026 (about 15h old, ~31 reactions). Apply by DM with CV. No experience level stated. Also hiring Full-Stack Developer. Check location and legitimacy first.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering"},
  {id: "ai-kohinoor-mills-ai-engineer-2026-11-22", name: "Huraira Javed", company: "Kohinoor Mills Limited", title: "AI Engineer", region: "Kasur (Raiwind Road) · on-site · 3–5 yrs", linkedin: "https://www.linkedin.com/in/huraira-javed-790455366/", status: "Draft ready", angle: "LLM APIs, AI agents, RAG, FastAPI plus React/Next.js/TypeScript full stack; 3.5 yrs fits the range.", researchNote: "LinkedIn post, 21 Nov 2026 (about 18h old). Needs Python/FastAPI and hands-on LLM work. Contact route is the poster (admin/HR officer). No email in the post.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering"},
  {id: "muhammad-haris-frontend-remote-2026-11-22", name: "Muhammad Haris", company: "Frontend team (company not named)", title: "Frontend Developer (React / Next.js / TypeScript)", region: "Remote · up to 3 yrs", linkedin: "https://www.linkedin.com/in/muhammad-haris09/", status: "Draft ready", angle: "Exact stack: React, Next.js, TypeScript, API integration; 1st-degree connection.", researchNote: "LinkedIn post, 22 Nov 2026 (minutes old). Apply link in the post (lnkd.in/dPR-quv5, opens codebeacon.site). Poster is a frontend developer who runs a React interview group, so the company is unclear: check it is a real employer. Salary negotiable.", message: "Not drafted: write 4–5 lines in your own words (see angle)", shared: "Nothing sent"},
  {id: "jamie-c-react-ts-engineers-2026-11-22", name: "Jamie C", company: "AI workspace startup (name not given)", title: "Product-minded Software Engineer (React, TypeScript, Node/Python)", region: "Remote · open globally", linkedin: "https://www.linkedin.com/search/results/content/?keywords=hiring%20software%20engineer%20startup%20remote&datePosted=%22past-24h%22", status: "Draft ready", angle: "React, TypeScript, Node, PostgreSQL; own the web app and dashboards.", researchNote: "LinkedIn post, 22 Nov 2026 (about 13h). Apply = LinkedIn connection request to Jamie C, no ATS. Pay stated far above market (USD 190–250K) with a connection-request-only process, so verify the company before sharing anything. Link is the search, open the post from there.", message: "Not drafted: write 4–5 lines in your own words (see angle)", shared: "Nothing sent"},
  {id: "kime-founders-2026-12-18", name: "Vasilij Brandt / Daniel Stein", company: "KIME", title: "CEO / CTO", region: "Copenhagen · no role confirmed", linkedin: "https://kime.ai/careers", status: "Draft ready", angle: "Dashboards plus agents for AI search: close to your AI SaaS front-end and scheduled-agent work at Boolmind.", researchNote: "Seed of EUR 5.8M (about USD 6.2M) led by Seed Capital, announced 17 Dec 2026 (Pomegra, TheSaaSNews). Careers page loads roles in the browser: open it. No email published.", message: "Not drafted: write 4–5 lines in your own words (see angle)", shared: "Nothing sent"},
  {id: "stag-team-2026-12-18", name: "Hiring team", company: "Stag", title: "Founders not found", region: "Orlando · no role confirmed", linkedin: "https://stag.io", status: "Draft ready", angle: "Developer tool company; repocards (npm, about 2,500 downloads) is your developer-tool proof.", researchNote: "Seed of USD 10.2M (Costanoa), 14 Dec 2026 (startupsraised.com). Simulates the infrastructure impact of code changes before deploy. No email or job board found.", message: "Not drafted: write 4–5 lines in your own words (see angle)", shared: "Nothing sent"},
  {id: "jumpad-founders-2026-12-18", name: "Mauricio Chamati / Danilo Barsotti", company: "Jumpad", title: "Co-founders", region: "Brazil · no role listed", linkedin: "https://jumpad.ai", status: "Draft ready", angle: "Admin dashboards and LLM API integration for a platform that runs AI models on company data.", researchNote: "Seed of USD 2.6M led by Citrino, 15 Dec 2026 (TheSaaSNews). No careers page, no email published. Time zone UTC-3.", message: "Not drafted: write 4–5 lines in your own words (see angle)", shared: "Nothing sent"},
  {id: "delightful-ai-founders-2026-12-18", name: "Harshel Bahl / Jorge Campos", company: "Delightful AI", title: "Founders", region: "San Francisco · no role listed", linkedin: "https://delightfullabs.ai/careers", status: "Draft ready", angle: "They need web apps for a paid expert network; React/Next.js plus LLM API work fits.", researchNote: "Seed of USD 12.5M (Nava Ventures, a16z speedrun and others), 14 Dec 2026 (TheSaaSNews). Founded Aug 2026. Careers page is a general form. Likely US-first: ask about remote.", message: "Not drafted: write 4–5 lines in your own words (see angle)", shared: "Nothing sent"},
  {id: "manifest-founders-2026-12-18", name: "Alex Shaw / Ryan Marten / Andy Konwinski", company: "Manifest", title: "Founders", region: "Remote-US roles only · long shot", linkedin: "https://www.manifest.sh/careers", status: "Draft ready", angle: "Agent-evaluation tooling; only worth writing with an agent-evaluation angle.", researchNote: "Seed of USD 60M co-led by a16z and Laude Ventures, about 15 Dec 2026 (RecodeX, secondary source). Open engineering jobs are Senior Backend (Remote-US) and Senior Infrastructure (clearance). Careers email in the private list.", message: "Not drafted: write 4–5 lines in your own words (see angle)", shared: "Nothing sent"},
  {id: "ai-medsynthea-ai-engineer-2026-12-18", name: "Hiring team", company: "Medsynthea", title: "Artificial Intelligence Engineer", region: "Lahore · On-site · Entry level", linkedin: "https://www.linkedin.com/jobs/view/4502556203/", status: "Draft ready", angle: "Entry level in Lahore at an AI-agents company for US medical billing.", researchNote: "LinkedIn job, 18 Dec 2026, under 25 applicants at scan. Python, neural networks, NLP, TensorFlow/PyTorch, APIs, Docker. Gaps: Python and ML/DL model training. Apply on LinkedIn (no email in the job).", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering"},
  {id: "ai-tekminds-agentic-voice-2026-12-18", name: "HR", company: "TekMinds International", title: "AI Engineer – Agentic & Voice AI (US Healthcare)", region: "Karachi or Lahore · Hybrid 3 days · 2–5 yrs", linkedin: "https://www.linkedin.com/jobs/view/4502524505/", status: "Draft ready", angle: "Daily Claude Code use, LLM agents and shipped products match; they ask for something you built or automated with AI.", researchNote: "LinkedIn job, 18 Dec 2026, 172 applicants at scan. Java is the main language (gap); Playwright, voice AI and EMR work are pluses. Shift overlaps US Central. Email in the private list.", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering"},
  {id: "solid-trevor-keith-2026-12-20", name: "Trevor Keith", company: "Solid", title: "Founder and CEO", region: "San Francisco · no role listed (growing engineering and forward-deployed teams)", linkedin: "https://www.linkedin.com/in/trevorkeith/", status: "Sent", angle: "AI agents that run business work across web, desktop, mobile and API and call Claude Code/Codex: your scheduled agents at Boolmind, n8n and Claude Code certificate fit, and forward-deployed client delivery matches your Upwork record.", researchNote: "Seed of USD 6M co-led by Glasswing Ventures and Runa Capital, announced 17 Dec 2026 (solid.tech/news/seed-round; Presspool). The announcement says the money grows engineering and forward-deployed teams. No job board found. Email in the private list (the contact link on the announcement page).", message: "Emailed on Dec 23; follow-up sent on Jan 1.", shared: "Full Stack CV"},
  {id: "matys-founders-2026-12-20", name: "Amine Mezzour / Adil Baaj", company: "Matys", title: "Co-founders (CEO / data engineering)", region: "Remote unknown · no role listed", linkedin: "https://www.linkedin.com/company/matys-ai/", status: "Draft ready", angle: "An AI data analyst that goes beyond dashboards: your live dashboards and AI SaaS front ends at Boolmind are the link.", researchNote: "Pre-seed of USD 3M (Global Founders Capital, Drysdale, Origins, Kima Ventures, OPRTRS Club), announced 16 Dec 2026 (matys.ai blog, Vestbee). Works inside Claude, Codex and Slack; private beta. No careers page, no email published.", message: "Not drafted: write 4–5 lines in your own words (see angle)", shared: "Nothing sent"},
  {id: "lumier-alan-nowogrodski-2026-12-20", name: "Alan Nowogrodski", company: "Lumier", title: "CEO", region: "Toronto · team of 6 · no jobs listed", linkedin: "https://www.linkedin.com/in/alannowogrodski/", status: "Draft ready", angle: "AI studio that turns an idea into a finished, editable video: your AI-Video-Maker project plus React front ends for AI SaaS.", researchNote: "Seed of USD 4.6M led by Version One Ventures (YC, Pioneer Fund and others), announced 14 Dec 2026 (Presspool, EIN Presswire). YC company page lists no jobs. No email published.", message: "Not drafted: write 4–5 lines in your own words (see angle)", shared: "Nothing sent"},
  {id: "freebuff-founders-2026-12-20", name: "James Grugett / Josh Park", company: "Freebuff", title: "CEO / CTO", region: "San Francisco only · long shot", linkedin: "https://www.ycombinator.com/companies/freebuff/jobs", status: "Draft ready", angle: "Free coding agent that also builds websites: repocards is your developer-tool proof. Only if they hire remote or sponsor.", researchNote: "Series A of USD 13.3M led by Standard Capital (YC and Vercel joined), announced 15 Dec 2026 (Presspool, SiliconANGLE). Open roles all in San Francisco (Design Engineer, new grads ok). No email published.", message: "Not drafted: write 4–5 lines in your own words (see angle)", shared: "Nothing sent"},
  {id: "ai-pixelplus-fullstack-ai-engineer-2026-12-20", name: "Hiring team", company: "PixelPlus", title: "Full-Stack AI Engineer (Next.js / Claude API), 6-week contract", region: "Remote · Lahore / Pakistan · experience not stated", linkedin: "https://www.linkedin.com/jobs/view/4500350370/", status: "Draft ready", angle: "Your exact stack: Next.js App Router, TypeScript, Supabase and LLM APIs; they ask for 1–2 live Next.js + LLM apps. Short contract with immediate start, so it may not wait for your prep.", researchNote: "LinkedIn job, posted 15 Dec 2026, 29 applicants at scan. MVP of a stealth creative SaaS: Claude structured outputs to generate HTML/Tailwind and SVG, canvas editor, Playwright export, Supabase auth/RLS, Stripe credits. Gaps: canvas/SVG editors, headless export, Stripe metering. Email in the private list (check the domain spelling).", message: "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", shared: "Nothing sent", track: "ai-engineering"},
  {id: "easezen-kashif-bin-umer-2026-12-21", name: "Kashif Bin Umer", company: "EaseZen Solutions", title: "Founder and CEO", region: "Rawalpindi / Islamabad · on-site fine · no role listed", linkedin: "https://www.linkedin.com/company/easezen-solutions", status: "Draft ready", angle: "Pakistani AI software company launching EaseRetail (inventory, POS, AI analysis) in Saudi Arabia by mid-February: your React/Next.js, React Native and live-dashboard work can help ship the web and mobile side.", researchNote: "News 15 Dec 2026 (TechJuice, Arab News): the founder plans to invest SAR 5M (about USD 1.33M, his own money, not a VC round) over 12 months from January 2027, plus an AI R&D centre called Zento. Offices in Rawalpindi and Islamabad, run from Jeddah, 35 engineers and AI architects. No careers page. Email in the private list (published on easezensolutions.com).", message: "Not drafted: write 4–5 lines in your own words (see angle)", shared: "Nothing sent"},
  {id: "gracex-founders-2026-12-21", name: "Andrea Carmignani / Fabian Eberle", company: "GraceX", title: "CEO / co-founder", region: "Rome / Turin / Remote (stated: across Europe) · Software Engineer, Forward Deployed Engineer", linkedin: "https://gracex.ai/careers", status: "Draft ready", angle: "A private company memory for people and AI agents: your AI SaaS front ends, scheduled agents and LLM API work fit, and the Forward Deployed role matches your Upwork client delivery. Ask whether remote from Pakistan works.", researchNote: "Pre-seed of over EUR 7M led by United Ventures (Primo Capital, CDP Venture Capital), announced 15 Dec 2026 (Unite.AI, FF News, Forbes Italia). Founders built and sold Keyless. Team of about 20. Apply through the form on the careers page (CV link, work link, what you want to work on). Process: a call, a paid work sample, then yes or no. No email published.", message: "Not drafted: write 4–5 lines in your own words (see angle)", shared: "Nothing sent"},
  {id: "vertical-peter-dolan-2026-12-21", name: "Peter Dolan", company: "Vertical", title: "Co-founder and CEO", region: "On-site London / LA / San Francisco · long shot (no visa info)", linkedin: "https://jobs.ashbyhq.com/verticallabs", status: "Draft ready", angle: "AI Engineer role turns expert knowledge into agent tools and evaluations and says no simulation background is needed: your agent and LLM product work fits. Only if they sponsor a visa.", researchNote: "Seed of USD 15M led by Founders Fund and Creandum, announced 17 Dec 2026 (tech.eu, SiliconANGLE). Co-founders Gaëtan Didier (ex Aston Martin F1 CFD) and David Khosid (ex Google DeepMind). Six roles on Ashby, all on-site; no sponsorship mentioned. No email published.", message: "Not drafted: write 4–5 lines in your own words (see angle)", shared: "Nothing sent"},
  {"id": "mentiora-alexander-taboriskiy-2026-12-22", "name": "Alexander Taboriskiy", "company": "Mentiora", "title": "Founder and CEO", "region": "Zurich or remote (country not stated) · Software Engineer, 3+ yrs", "linkedin": "https://mentiora.ai/jobs/software-engineer/", "status": "Sent", "angle": "The role asks for TypeScript, React, Next.js and Postgres plus customer-facing dashboards: your AI SaaS front ends and live dashboards at Boolmind match, and so do the years.", "researchNote": "Seed of EUR 12M led by OneTarget, 15 Dec 2026 (Tech Funding News, Startup Stash). AI customer-service agents for companies. Gaps: strong Python for APIs, Prisma, Terraform, Kubernetes. Ask whether remote from Pakistan works. Email in the private list.", "message": "Emailed on Dec 23; follow-up sent on Jan 1.", "shared": "Full Stack CV"},
  {"id": "farmevo-habab-idrees-2026-12-22", "name": "Habab Idrees / Ali Fawad", "company": "Farmevo Technologies", "title": "CTO / CEO", "region": "Karachi engineering base · no role listed", "linkedin": "https://farmevo.ai/contact", "status": "Sent", "angle": "Pakistani founders growing their technology teams in Pakistan: your live maps (Hopn), dashboards (Boolmind) and React Native fit the web and mobile side of their drone-survey product.", "researchNote": "Seed of USD 4M from Gutter Capital, 21 Dec 2026 (Dawn); part of it expands the technology teams in Pakistan. Farm and forest surveys with drones, sensors and AI. No careers page, stack not published. General contact email in the private list.", "message": "Emailed on Dec 23; follow-up sent on Jan 1.", "shared": "Full Stack CV"},
  {"id": "galaxies-founders-2026-12-22", "name": "Daniel Victorino / Pietro Lancieri / Rafael Tortella", "company": "Galaxies", "title": "Co-founders", "region": "Remote-first (Brazil and London) · talent pool only", "linkedin": "https://www.galaxieslabs.com/galaxies/careers", "status": "Draft ready", "angle": "AI product for marketing teams, remote and async, language models used daily: your AI SaaS front ends and Claude Code work fit. Ask about Pakistan first.", "researchNote": "Seed of R$23M co-led by Google AI Futures Fund, Monashees and DGF, listed 22 Dec 2026 (TheSaaSNews). Synthetic personas to test campaigns. No open role and no email published; careers page has a talent pool.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "aesona-ian-huang-2026-12-22", "name": "Ian Huang", "company": "Aesona", "title": "Co-founder and CEO", "region": "Location not stated · no role listed · long shot", "linkedin": "https://www.aesona.com", "status": "Sent", "angle": "No product shown yet: offer to build the first web/mobile app around their models. Only with a product-building angle.", "researchNote": "Seed of USD 6.2M led by Work-Bench, 15 Dec 2026 (SiliconANGLE). AI models aligned to one individual; a research team. Careers email in the private list (published on their site).", "message": "Emailed on Dec 23; follow-up sent on Jan 1.", "shared": "Full Stack CV"},
  {"id": "ai-albi-ai-ml-engineer-2026-12-22", "name": "Hiring team", "company": "Albi", "title": "AI / ML Engineer (Applied AI & Automations)", "region": "Karachi listing · check location · 3+ yrs", "linkedin": "https://www.linkedin.com/jobs/view/4328059055/", "status": "Draft ready", "angle": "LLM features, AI workflows and REST APIs: your LLM API work and scheduled agents match the applied part; 3+ yrs of software engineering counts.", "researchNote": "LinkedIn job, 21 Dec 2026, 123 applicants at scan, tagged mid-senior. Y Combinator backed SaaS. Gaps: strong Python, RAG/vector search in production, cloud deployment. Apply on LinkedIn (no email in the job).", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "spice-zeid-husban-2026-12-23", "name": "Zeid Husban / Wadi Hawi / Yousef Sawalha", "company": "SPICE", "title": "CEO / co-founders", "region": "Riyadh · hires remote engineers in Pakistan · Gulf hours", "linkedin": "https://careers.getspice.com", "status": "Draft ready", "angle": "Restaurant app on Node.js, TypeScript and PostgreSQL: your 2 live React Native apps and Node APIs fit the app and product side.", "researchNote": "Pre-seed of USD 10M (Sukna Ventures, 500 Global, Palm Ventures), 22 Dec 2026 (Wamda), partly for engineering hires. The one Pakistan job, Senior Integrations Engineer (3 to 6+ yrs), needs restaurant POS integrations you do not have: ask about app or product engineering instead. No email published; use the careers site.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "earendil-technical-staff-2026-12-23", "name": "Hiring team", "company": "Earendil", "title": "Member of the Technical Staff", "region": "Vienna / San Francisco / London · long shot (no remote or visa info)", "linkedin": "https://earendil.com/join/", "status": "Draft ready", "angle": "Open-source tools for AI agents (Pi): repocards, made for AI coding assistants, is your proof. Ask about remote or a visa first.", "researchNote": "Seed of USD 25M (Union Square Ventures, Accel, Balderton), 22 Dec 2026 (aifunding.me only, not confirmed elsewhere). Email and subject line in the private list.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "xios3-karl-hyltberg-2026-12-23", "name": "Karl Hyltberg", "company": "XIOS/3", "title": "CEO", "region": "Sweden · no role listed · long shot", "linkedin": "https://xios3.com", "status": "Draft ready", "angle": "A format for apps written by AI, working with Claude: your daily Claude Code use and repocards are the link.", "researchNote": "EUR 12M from angels and family offices, disclosed 18 Dec 2026 (Tech.eu). Product on a waiting list, no careers page. Email in the private list.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "ai-growyourpropfirm-automation-engineer-2026-12-23", "name": "Jelena Mladenovic", "company": "GrowYourPropFirm", "title": "Automation Engineer (n8n / LLM workflows)", "region": "Remote · listed under Pakistan · Entry level · Contract", "linkedin": "https://www.linkedin.com/jobs/view/4502865675/", "status": "Draft ready", "angle": "n8n, REST APIs, webhooks, JavaScript and LLM APIs: one of the closest fits, with little ML or Python needed.", "researchNote": "LinkedIn job, 22 Dec 2026, over 200 applicants at scan. Have 1–2 n8n workflows ready to show; Make and Zapier may be new. No email in the description: apply on LinkedIn or message the poster.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "revyl-landseer-enga-2026-12-24", "name": "Landseer Enga / Anam Hira", "company": "Revyl", "title": "CEO / CTO", "region": "San Francisco · long shot (the open role is US citizen/visa only)", "linkedin": "https://www.revyl.com/careers", "status": "Draft ready", "angle": "Cloud devices where AI agents test mobile apps: you shipped 2 React Native apps alone and use coding agents daily. Ask about remote contract work, not the listed job.", "researchNote": "Seed of USD 9.5M (Felicis, General Catalyst, Y Combinator), dated 17 Dec 2026 (TheSaaSNews). Software Engineer, 1+ years, San Francisco, no sponsorship. Published email in the private list.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "ai-neuralige-associate-python-ai-2026-12-24", "name": "Hiring team", "company": "Neuralige", "title": "Associate Software Engineer (Python & AI)", "region": "Lahore · 6–12 months of experience", "linkedin": "https://freehire.me/jobs/associate-software-engineer-python-ai-neuralige-lahore-neuralige-pintern-net-pmzels6o", "status": "Draft ready", "angle": "Truly entry level: adding AI models to web apps, which you did with LLM APIs.", "researchNote": "freehire copy of a Pintern listing, 19 Dec 2026. Gaps: Python and a Python web framework. No email published; the apply link opened a job board home page at scan.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-artilence-software-engineer-2026-12-24", "name": "Hiring team", "company": "Artilence", "title": "Software Engineer (Python, LLM, LangChain)", "region": "Johar Town, Lahore · 3 PM to 12 AM · 6 months to 2 years", "linkedin": "https://www.careers-page.com/artilence/job/L7949X93", "status": "Draft ready", "angle": "LLM features and APIs: your LLM API work, REST APIs and databases carry over.", "researchNote": "Company careers page, open on 24 Dec 2026; listed on freehire 18 Dec. Gaps: Python with Django or Flask, LangChain, RAG and fine-tuning.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-provoxglobal-ai-engineer-2026-12-24", "name": "Hiring team", "company": "ProvoxGlobal", "title": "AI Engineer (Dialogflow voice agents)", "region": "Islamabad · On-site · 7 PM to 4 AM · years not stated", "linkedin": "https://www.linkedin.com/jobs/view/4502556804/", "status": "Draft ready", "angle": "Node.js, REST APIs, SQL and JavaScript instead of Python: closer to your stack than most AI jobs.", "researchNote": "freehire copy of a LinkedIn job, 18 Dec 2026. Gaps: Google Cloud and Dialogflow CCAI, voice testing. Looks closed on 24 Dec: 31 applicants and no Apply button.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-envobyte-ai-engineer-2026-12-24", "name": "Hiring team", "company": "Envobyte", "title": "AI Engineer (AI and backend)", "region": "Remote · Worldwide · 3+ yrs backend, 1+ yr LLM", "linkedin": "https://www.linkedin.com/jobs/view/4505909858/", "status": "Draft ready", "angle": "Node.js backend, LLM APIs and structured outputs for mobile apps match your work. Stretch role.", "researchNote": "freehire copy of a LinkedIn job, 23 Dec 2026. Gaps: PyTorch, GPU inference, image models, LLM evaluation, FastAPI. Open on 24 Dec, but over 200 applicants. Apply on LinkedIn.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-tkxel-gen-ai-engineer-2026-12-24", "name": "Hiring team", "company": "Tkxel", "title": "GEN AI Engineer", "region": "Lahore · years not stated · stretch", "linkedin": "https://tkxel.zohorecruit.com/jobs/Careers/524295000044897223", "status": "Draft ready", "angle": "Prompting and AI pipelines match your LLM API features; the rest needs prep.", "researchNote": "Company hiring system, 22 Dec 2026 (freehire). Gaps: strong Python, LangChain/LangGraph, fine-tuning, RAG and vector stores, MLOps. Apply by the form.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "techtimize-mern-ai-engineer-2026-12-24", "name": "Hiring team", "company": "Techtimize", "title": "MERN Stack + AI Engineer", "region": "Lahore · Full-time · 1–2 yrs", "linkedin": "https://www.linkedin.com/company/nokri-community/", "status": "Sent", "angle": "MERN and Next.js plus LLM APIs in 2 AI SaaS products.", "researchNote": "LinkedIn post by Nokri Community, about 23 Dec 2026, 1 reaction. Email in the private list, with the subject line they ask for. Gaps: Python/FastAPI, RAG, NestJS, AWS/Docker. You emailed them about a Frontend role in Jan 2026.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Applied by email on Dec 24"},
  {"id": "broadstone-frontend-react-2026-12-24", "name": "Maryam Faraz", "company": "Broadstone Technologies", "title": "Frontend Developer (React.js)", "region": "Gulberg, Lahore · On-site · 2–3 yrs", "linkedin": "https://forms.gle/RDp7oNerpvcuKkD29", "status": "Sent", "angle": "React front ends of 2 AI SaaS platforms in production.", "researchNote": "LinkedIn post by their HR, about 23 Dec 2026, 87 reactions. Apply by the Google Form (needs CGPA and a CV upload). The same form lists AI/ML Engineer. Different role from the November draft.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Applied by the Google Form on Dec 24"},
  {"id": "hirexae-full-stack-2026-12-24", "name": "Moeed Akram", "company": "Hirexae (recruiter, client not named)", "title": "Senior Full-Stack Software Engineer", "region": "Remote · Pakistan only · 3+ yrs", "linkedin": "https://www.linkedin.com/in/moeed-akram-1368a7199/", "status": "Sent", "angle": "React, Next.js, TypeScript, Node, MongoDB and PostgreSQL at 3.5 years.", "researchNote": "LinkedIn post, 24 Dec 2026. Email in the private list, or DM. Gaps: AWS, Docker, CI/CD, GraphQL, testing. Red flags: free-mail address, no client or pay named.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Applied by email on Dec 24"},
  {"id": "must-company-junior-software-engineer-2026-12-24", "name": "Hiring team", "company": "MUST Company", "title": "AI-Native Junior Software Engineer", "region": "Remote · Pakistan listed · 1–3 yrs · Contractor", "linkedin": "https://matchhire.must.company/apply/roRC0QT1-c08aQaVzV2FUzwJr0MGkTK1", "status": "Draft ready", "angle": "Daily Claude Code use, repocards and 2 shipped apps are the evidence they ask for.", "researchNote": "LinkedIn post about 19 Dec 2026; form open on 24 Dec. They say the role is for people under 25. No pay stated; possible unpaid task of up to 4 hours.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "mytech-node-backend-2026-12-24", "name": "Hiring team", "company": "MyTech Solutions", "title": "Node.js Backend Developer", "region": "Remote · Pakistan · 2+ yrs", "linkedin": "https://mytechrcm.com/showCareerDetail.html?id=8", "status": "Sent", "angle": "Node, Express, PostgreSQL and REST APIs in production.", "researchNote": "Company careers page, deadline 11 Jan 2027, found through their LinkedIn post of 23 Dec. Gaps: NestJS, Docker. Backend only.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Applied by email on Dec 24"},
  {"id": "agentic-global-associate-software-engineer-2026-12-24", "name": "Hiring team", "company": "Agentic Global Systems", "title": "Associate Software Engineer", "region": "DHA Phase 8, Lahore · On-site · 5 PM to 2 AM · 1–2 yrs", "linkedin": "https://agenticsysltd.com/careers/associate-software-engineer", "status": "Draft ready", "angle": "React, Node, TypeScript and Next.js; above the level they ask for.", "researchNote": "Company careers page, no post date, seen 24 Dec 2026. Ask about pay first: junior level and a night shift.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "zk-group-full-stack-mobile-2026-12-24", "name": "Hiring team", "company": "ZK Group Holdings", "title": "Full-Stack Web & Mobile Developer", "region": "Remote · Anywhere", "linkedin": "https://www.linkedin.com/company/zkgroup-co/", "status": "Sent", "angle": "React, Next.js, Node and React Native in one person.", "researchNote": "LinkedIn posts, 23–24 Dec 2026. ZK Group, Gloucester UK, runs franchise brands; its website is only a Coming soon page and no pay is given. No unpaid work.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Applied by email on Dec 24"},
  {"id": "ai-must-company-applied-ai-engineer-2026-12-24", "name": "Hiring team", "company": "MUST Company", "title": "Applied AI Engineer", "region": "Remote · Pakistan listed · Contractor · years not stated", "linkedin": "https://matchhire.must.company/apply/v-S30X6Nz5mRZC2BfYNzmX7fCLWsaXUm", "status": "Draft ready", "angle": "Accepts JavaScript/TypeScript: API integrations, n8n workflows and LLM features match.", "researchNote": "LinkedIn post about 19 Dec 2026; form open on 24 Dec. Gaps: evaluation sets, RAG. No pay stated; possible unpaid task of up to 4 hours. Apply by the form.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-solexes-junior-ai-engineer-2026-12-24", "name": "Hiring team", "company": "Solexes", "title": "Junior AI Engineer (Generative & Applied AI)", "region": "Islamabad · On-site · Fresh to 1 yr", "linkedin": "https://www.solexes.com/careers", "status": "Draft ready", "angle": "Truly entry level; LLM API features and AI projects are the evidence to show.", "researchNote": "LinkedIn posts, 18–24 Dec 2026. Gaps: Python depth, LangChain/LangGraph, RAG, ML basics. Email in the private list.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-mytech-python-ai-ml-engineer-2026-12-24", "name": "Hiring team", "company": "MyTech Solutions", "title": "Python AI/ML Engineer", "region": "Remote · Pakistan · 2+ yrs", "linkedin": "https://mytechrcm.com/showCareerDetail.html?id=11", "status": "Not a fit", "angle": "LLM-powered product features, which you built on the front end.", "researchNote": "LinkedIn post 23 Dec 2026, deadline 13 Jan 2027. Gaps: Python, PyTorch, RAG, FastAPI, vector databases. Apply by the form.", "message": "Not applying: Python-first AI/ML role, not a fit.", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-devminds-ai-engineer-2026-12-24", "name": "Hiring team", "company": "Devminds Studio", "title": "AI Engineer (LLM & Agentic AI)", "region": "Lahore · On-site · 2–5 yrs Python · stretch", "linkedin": "https://forms.gle/CAuX3f5yfdCfmCCx9", "status": "Draft ready", "angle": "Claude Code is mandatory and you use it daily.", "researchNote": "LinkedIn post 23 Dec 2026. Gaps: professional Python, LangChain, LangGraph, RAG, FastAPI. Apply by the Google Form.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-adept-tech-ai-engineer-2026-12-24", "name": "Musffa Ikram", "company": "Adept Tech Solutions", "title": "Senior AI Engineer (Agentic Systems)", "region": "Islamabad · On-site · 1–2 yrs · stretch", "linkedin": "https://www.linkedin.com/in/musffa-ikram/", "status": "Draft ready", "angle": "Only 1–2 years asked despite the title; agent features are the overlap.", "researchNote": "LinkedIn post 23 Dec 2026. Gaps: Python agents, PyTorch/TensorFlow, statistics, fine-tuning. Email in the private list.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ips-pakistan-full-stack-frontend-2026-12-25", "name": "Hiring team", "company": "IPS Pakistan (Information Process Solutions)", "title": "Full Stack Engineer, Frontend Focused", "region": "Lahore · 3–5 yrs", "linkedin": "https://ips.flowhcm.com/#/jobopenings", "status": "Sent", "angle": "Modern JavaScript with AI coding tools, in your city; you built 2 AI SaaS front ends in production.", "researchNote": "LinkedIn post by ByteNetwork, 24 Dec 2026, 7 reactions. PKR 180,000–240,000 a month on Indeed (Easy Apply). The portal lists it only as \"Software Developer\" (JP-3 or JP-4), closes 1 Feb 2027. Full requirements not read.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "mytech-full-stack-mern-2026-12-25", "name": "Hiring team", "company": "MyTech Solutions", "title": "Full Stack MERN Developer", "region": "Remote · Pakistan · 2+ yrs", "linkedin": "https://mytechrcm.com/showCareerDetail.html?id=14", "status": "Sent", "angle": "MongoDB, Express, React, Node.js and TypeScript are your Boolmind stack, with 3.5 years against the 2+ asked.", "researchNote": "LinkedIn post, 24 Dec 2026, 10 reactions. 2 positions, deadline 14 Jan 2027, apply by the form. You applied on 24 Dec for their Senior React.js and Node.js roles; this one is different. Gap: automated testing.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "codeitdevs-web-app-developer-2026-12-25", "name": "Hiring team", "company": "CodeItDevs", "title": "Web Application Developer / AI Web Application Developer", "region": "Remote · Pakistan · long term", "linkedin": "https://www.linkedin.com/company/codeitdevs/", "status": "Sent", "angle": "MERN, React and Node.js are their main skills; you add 2 AI SaaS front ends and daily Claude Code.", "researchNote": "LinkedIn post, 25 Dec 2026, 3 reactions; email in the private list. You applied on 7 Oct for Frontend Developer (no reply); these are different roles. No job description or pay given.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "avora-digital-freelance-developer-2026-12-25", "name": "Shahzeb Gondal", "company": "Avora Digital", "title": "Freelance front-end / full-stack developer", "region": "Remote · per project", "linkedin": "https://www.linkedin.com/in/shahzeb-gondal-2a3a50247/", "status": "Sent", "angle": "He sells fast websites; you took a client site from Lighthouse 82 to 100 and are Top Rated on Upwork.", "researchNote": "LinkedIn post, 25 Dec 2026, 5 reactions. He asks for \"DEV\" plus a portfolio on WhatsApp, or message him. Paid per milestone, no rates named. Small agency: agree the fee in writing first.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "ai-chatsink-recruiter-ai-engineer-2026-12-25", "name": "Musffa Ikram", "company": "Lahore technology company (not named)", "title": "AI Engineer", "region": "Lahore · 1–3 yrs", "linkedin": "https://www.linkedin.com/in/musffa-ikram/", "status": "Draft ready", "angle": "LLM API features in 2 AI SaaS products, and the years asked match.", "researchNote": "LinkedIn post, 23 Dec 2026, 38 reactions; email in the private list. Gaps: professional Python, PyTorch/TensorFlow, RAG. Ask which company it is.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-ibex-ai-agent-optimization-developer-2026-12-25", "name": "Anushka Shahid Javed", "company": "ibex", "title": "AI Agent Optimization Developer", "region": "Lahore · On-site · 1–4 yrs · 12-month contract", "linkedin": "https://www.linkedin.com/jobs/view/4504993751/", "status": "Draft ready", "angle": "Improving a live customer-service AI agent: Claude, APIs and JSON, with little Python or ML.", "researchNote": "LinkedIn job, 24 Dec 2026, open but over 200 applicants. Gaps: no Ada or similar agent platform, no customer-service AI. Apply on LinkedIn.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-empire-developments-ai-engineer-2026-12-25", "name": "Muneeba Mushtaque", "company": "Empire Developments", "title": "AI Engineer (Python & LLMs)", "region": "Karachi · On-site · 2–5 yrs · stretch", "linkedin": "https://www.linkedin.com/in/muneeba-mushtaque/", "status": "Draft ready", "angle": "They build on Claude models and AI agents, which you use daily.", "researchNote": "LinkedIn post, 24 Dec 2026; email and subject line in the private list. PKR 150,000–300,000 a month, paid 48-hour task. Gaps: Python, RAG, model training. Needs links to two AI projects.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-dakia-applied-ai-engineer-2026-12-25", "name": "Wajeeha Khan", "company": "Dakia.ai", "title": "Applied AI Engineer (Voice AI, React & Laravel)", "region": "Lahore · On-site · years not stated · stretch", "linkedin": "https://www.linkedin.com/in/wajeeha-khan-a8ab02281/", "status": "Draft ready", "angle": "The React, LLM API and WebSocket parts fit your work.", "researchNote": "LinkedIn post, 25 Dec 2026, 4 reactions; email and subject line in the private list. Gaps: Python, PHP/Laravel, speech tools.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "coalition-technologies-frontend-2026-12-26", "name": "Hiring team", "company": "Coalition Technologies", "title": "Remote Front End Developer", "region": "Remote · worldwide · US Pacific hours", "linkedin": "https://app.testedrecruits.com/posting/16886", "status": "Draft ready", "angle": "Fast, responsive front ends: a client site from Lighthouse 82 to 100, plus daily AI coding tools.", "researchNote": "LinkedIn post by Campus2Career, 25 Dec 2026, 1 reaction. Apply by the form; no email published. Hours are 9-6 Pacific (10 PM to 7 AM in Pakistan), with time tracking and a skills test with video. Gaps: expert jQuery, PSD to HTML/CSS agency work.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "ai-augment-lab-ai-engineer-2026-12-26", "name": "Hiring team", "company": "Augment Lab", "title": "AI Engineer", "region": "Remote · Pakistan · years not stated", "linkedin": "https://www.augmentlab.co/careers/ai-engineer", "status": "Draft ready", "angle": "Shipped AI product work: front ends of 2 AI SaaS products and scheduled AI agents.", "researchNote": "Company careers page, read 26 Dec 2026, no date on it. Apply by the form; a contact address is in the private list. Gaps: strong Python, RAG, evaluation. Apply for their Frontend Engineer role first.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-citizen-textile-ai-associate-2026-12-26", "name": "Hiring team", "company": "Citizen Textile Mills", "title": "AI & Digital Transformation Associate", "region": "Karachi · On-site · 0–2 yrs · fallback", "linkedin": "https://www.linkedin.com/jobs/view/4504268656/", "status": "Draft ready", "angle": "Workflow automation (n8n) and daily AI tools; the level matches.", "researchNote": "LinkedIn job, 26 Dec 2026, 2 applicants at scan. Staff training and Microsoft Power Platform work, not AI engineering. Gap: Power Apps, Power Automate, Power BI.", "message": "Not drafted: apply after your AI-engineering prep. No email published: use Easy Apply on LinkedIn.", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "at-web-technologies-full-stack-2026-12-26", "name": "Arshad Iqbal", "company": "At Web Technologies", "title": "Full Stack Developer (3-month contract)", "region": "Remote", "linkedin": "https://www.linkedin.com/in/mrarshadiqbal/", "status": "Draft ready", "angle": "React/Next.js and Node.js, with AI features shipped in 2 SaaS products and 8 Upwork contracts at 100% Job Success.", "researchNote": "LinkedIn posts, 26 Dec 2026, under an hour old at the scan, 2 reactions. Apply by DM or comment. He posted several similar contract roles at once with no pay: ask about the client, the pay and the start date. A similar Software Engineer role asks 3+ years and cloud deployment.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "techyza-full-stack-ai-2026-12-26", "name": "Nasir Naseer", "company": "Techyza", "title": "Full-Stack / AI Developer", "region": "Remote · Pakistan named · Edinburgh and Rawalpindi", "linkedin": "https://www.linkedin.com/in/nasir-naseer/", "status": "Sent", "angle": "They ask for live links: apps on both stores, an npm package, and a client site from Lighthouse 82 to 100.", "researchNote": "LinkedIn post, 26 Dec 2026, 9 reactions, 30 comments; general email in the private list. ERP, POS, CRM and AI agent work. Gaps: no ERP or POS; the agency is mostly WordPress/PHP, so ask about the stack and pay.", "message": "Applied on Jan 1 with the Full Stack CV.", "shared": "Full Stack CV"},
  {"id": "ai-at-web-technologies-ai-agent-developer-2026-12-26", "name": "Arshad Iqbal", "company": "At Web Technologies", "title": "AI Agent & Automation Developer (3-month contract)", "region": "Remote · years not stated", "linkedin": "https://www.linkedin.com/in/mrarshadiqbal/", "status": "Draft ready", "angle": "n8n, Node.js APIs and scheduled AI agents; JavaScript is accepted, not only Python.", "researchNote": "LinkedIn post, 26 Dec 2026, 4 reactions. Apply by DM or comment. Gap: no agent framework (LangGraph, CrewAI) in production.", "message": "Not drafted: no email published. Contact him by LinkedIn DM; you can mention it in the same message as the Full Stack role.", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "midline-mobile-engineer-2026-12-27", "name": "Hiring team", "company": "Midline", "title": "Mobile Engineer", "region": "Remote · anywhere", "linkedin": "https://careers.usemidline.com/careers/mobile-engineer", "status": "Draft ready", "angle": "Only mobile developer at Hopn: took two React Native apps from nothing to both stores in 4 months, which is what this role asks for.", "researchNote": "LinkedIn post, 26 Dec 2026, about 11 h old, 2 reactions. Monitoring tool for APIs and web apps, in beta, small team in Abuja. First mobile product, from first decision to release; React Native accepted. Apply by form. Check: very small company, no pay or contract terms given.", "message": "Not sent: the form needs a public CV link and your own view of their dashboard, which needs an account.", "shared": "Nothing sent"},
  {"id": "danvora-software-engineer-2026-12-27", "name": "Hiring team", "company": "Danvora", "title": "Software Engineer (AI-assisted development)", "region": "Remote · Pakistan · 7 PM-4 AM", "linkedin": "https://www.linkedin.com/company/danvora/", "status": "Sent", "angle": "Uses Claude Code daily, shipped LLM features in 2 SaaS products, n8n; asks 1-2 years.", "researchNote": "Their LinkedIn post, about 22 Dec 2026, 1 reaction; seen again in a job round-up on 27 Dec. Automation agency. Resume and portfolio by email (address in the private list), then a coding test. Gaps: AWS and Python. No pay given; full-time, part-time or contract.", "message": "Emailed on Dec 30 with the full stack CV.", "shared": "Full stack CV"},
  {"id": "mytech-react-native-2026-12-27", "name": "Hiring team", "company": "MyTech Solutions", "title": "React Native Developer", "region": "Remote · Pakistan · 2+ yrs", "linkedin": "https://mytechrcm.com/showCareerDetail.html?id=18", "status": "Sent", "angle": "Hopn's two live React Native apps are exact proof; TypeScript and Expo too.", "researchNote": "LinkedIn post, 26 Dec 2026, about 12 h old, 1 reaction. 2 positions, deadline 16 Jan 2027. You already emailed them on 24 and 25 Dec for web roles and have no reply, so use the form for this one. Gap: Redux is asked for.", "message": "Applied through their careers form on Dec 30.", "shared": "React Native CV"},
  {"id": "ai-kamayi-ai-specialist-2026-12-27", "name": "Hiring team", "company": "Kamayi", "title": "AI Specialist, GenAI & Automation", "region": "Johar Town, Lahore · on-site · 2-3 yrs", "linkedin": "https://www.thebriefed.co/job/ai-specialist-genai-automation-kamayipk-lahore", "status": "Draft ready", "angle": "n8n, LLM APIs and scheduled AI agents; no Python or model training asked.", "researchNote": "Job board listing taken from LinkedIn, about 24 Dec 2026. Prompting, ChatGPT/Claude/Gemini, Make, Zapier or n8n, API integrations, AI agents. Email in the private list. You wrote to Kamayi on 20 Dec about a web role and have no reply.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "thedesigners-junior-full-stack-2026-12-27", "name": "Hiring team", "company": "thedesigners", "title": "Junior Full-Stack Web Developer (freelance)", "region": "Remote · contract", "linkedin": "https://www.linkedin.com/company/thedesigners-studio/posts/", "status": "Sent", "angle": "Next.js, React and TypeScript from Figma designs; maps and booking flows built at Hopn; a client site from Lighthouse 82 to 100.", "researchNote": "LinkedIn post, 26 Dec 2026, about 12 h old, 8 reactions. One website for a hearing-care client: bookings, e-commerce, accounts. Apply by Google form (link in the post); no location limit given. Gaps: Razorpay, Zoho. Check: Bengaluru studio, junior level, no budget given, so ask the pay and whether they can pay someone in Pakistan.", "message": "Applied on Jan 1 on their Google form.", "shared": "Links only"},
  {"id": "khodexa-mern-react-native-2026-12-28", "name": "Hiring team", "company": "Khodexa", "title": "MERN Stack Developer (also hires React Native)", "region": "Islamabad · on-site · 6 months to 1 year", "linkedin": "https://khodexa.com/careers", "status": "Not a fit", "angle": "Two live React Native apps and 3.5 years of React, Node.js and MongoDB; ask for a mid-level seat.", "researchNote": "LinkedIn post, 27 Dec 2026, about 15 h old, 18 reactions. Deadline 15 Jan 2027. Their careers page says they hire MERN and React Native all year. Email in the private list. Gaps: junior level, so ask the pay range; on-site.", "message": "Skipped on Dec 30: asks for 1 year of experience at most.", "shared": "Nothing sent"},
  {"id": "techkoders-software-developer-2026-12-28", "name": "Hiring team", "company": "TechKoders", "title": "Software Developer (IT / AI)", "region": "Johar Town, Lahore · full-time · 3+ yrs", "linkedin": "https://techkoders.com/contact.html", "status": "Sent", "angle": "3.5 years, AI features in 2 products, foreign clients on Upwork.", "researchNote": "LinkedIn post, 27 Dec 2026, about 10 h old, 1 reaction. Staffing company with clients in the US, UK, Australia and the Gulf. Email and subject line in the private list. No stack given: ask for it.", "message": "Emailed on Dec 30 with the full stack CV.", "shared": "Full stack CV"},
  {"id": "quickhyre-full-stack-2026-12-28", "name": "Dhanraj G", "company": "QuickHyre AI", "title": "Full-Stack Developer, junior to mid-level (React, TypeScript, Supabase)", "region": "Remote · contract", "linkedin": "https://www.linkedin.com/in/dhanraj-shinemaven/", "status": "Draft ready", "angle": "React, TypeScript and Supabase are all in LenaDena; React and TypeScript daily for 3.5 years.", "researchNote": "LinkedIn post, 28 Dec 2026, about 1 h old, 20 reactions. Start within 1-2 weeks. Check first: the client is not named and applying means signing up on their platform. Ask by DM who the client is and whether Pakistan is accepted.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "ai-scispot-junior-ai-automation-engineer-2026-12-28", "name": "Hiring team", "company": "Scispot", "title": "Junior AI Automation Engineer", "region": "Remote · anywhere", "linkedin": "https://www.scispot.com/jobs/junior-ai-automation-engineer", "status": "Draft ready", "angle": "n8n, Node.js APIs, LLM APIs and daily Claude Code use; no Python asked.", "researchNote": "Company careers page, no date; shared on LinkedIn about 27 Dec 2026. n8n, Cursor and Claude, JavaScript, webhooks, HubSpot. Gap: HubSpot is listed as required. Email in the private list. Worth applying now, not later.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-sastaticket-associate-ai-engineer-2026-12-28", "name": "Hiring team", "company": "Sastaticket.pk", "title": "Associate AI Engineer", "region": "Karachi · on-site · 1-2 yrs", "linkedin": "https://www.sastaticket.pk/jobs/associate-ai-engineer", "status": "Draft ready", "angle": "LLM APIs, scheduled agents and REST APIs from Boolmind.", "researchNote": "Company job page, shared on LinkedIn 27 Dec 2026. Python, tool calling, agent workflows, LLM evaluation, LangChain or model APIs. Gaps: Python, evaluation, unit testing. Apply with the form on the page.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-nexariza-ai-ml-engineer-2026-12-28", "name": "Hiring team", "company": "Nexariza AI", "title": "AI/ML Engineer", "region": "Remote · Lahore company · 1+ yr", "linkedin": "https://nexariza.com/jobs/00ba4e08-5fb8-4412-9dd1-5c7a929f72f6", "status": "Draft ready", "angle": "Generative AI features shipped; they also build React/Next.js and mobile apps.", "researchNote": "Company job page, shared on LinkedIn 27 Dec 2026. Python, TensorFlow/PyTorch, deep learning, generative AI. Gaps: Python and model training. A stretch.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-kcloudai-ai-ml-engineer-2026-12-28", "name": "Hiring team", "company": "KCloudAI", "title": "AI/ML Engineer (entry level)", "region": "Lahore · on-site · 0-2 yrs", "linkedin": "https://www.kcloudai.com/careers/junior-ai-ml-engineer", "status": "Draft ready", "angle": "LLM API work; junior role with training from senior engineers.", "researchNote": "Company job page, shared on LinkedIn 27 Dec 2026. Python, TensorFlow/PyTorch, data preparation, Azure OpenAI. Gaps: Python, machine learning basics, Azure. Entry-level pay.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "iks-logics-mern-ai-assisted-2026-12-29", "name": "Mahnoor Shahid", "company": "IKS Logics", "title": "Mid-Level Full-Stack Developer (MERN + AI-assisted development)", "region": "Lahore · Model Town Link Road · on-site · 2+ years", "linkedin": "https://www.linkedin.com/in/mahnoor-shahid-062249389/", "status": "Sent", "angle": "MERN daily for 3.5 years, and Claude Code every day; they require real use of AI coding tools.", "researchNote": "LinkedIn post, 28 Dec 2026, about 19 h old, 53 reactions. Email in the private list, or their Google Form (link in the post). Send GitHub and project links with the CV. TypeScript, Next.js and LLM APIs are a plus for them. Gaps: Docker and CI/CD are light. No pay given.", "message": "Emailed on Dec 30 with the full stack CV.", "shared": "Full stack CV"},
  {"id": "cavryx-junior-full-stack-2026-12-29", "name": "Hiring team", "company": "Cavryx Technologies", "title": "Junior Full Stack Developer (React/Next.js, Node.js, SQL)", "region": "Remote · Pakistan · full-time", "linkedin": "https://cavryx.co.uk/careers", "status": "Sent", "angle": "Can explain a shipped project line by line; React, Next.js, Node.js and TypeScript daily for 3.5 years.", "researchNote": "LinkedIn post, 29 Dec 2026, about 5 h old, 2 reactions. Small, new London company. Apply with the form on their careers page. The interview includes a live bug fix without AI tools. Gaps: writing tests; junior level, so ask the pay range early.", "message": "Applied through their careers form on Dec 30.", "shared": "Full stack CV"},
  {"id": "ai-syntax-talents-ai-engineer-2026-12-29", "name": "Hiring team", "company": "Syntax Talents", "title": "AI Engineer (Agentic AI and Automation)", "region": "Remote · Pakistan only · UAE client · 3-5 yrs full-stack", "linkedin": "https://www.linkedin.com/company/syntax-talents/posts/", "status": "Draft ready", "angle": "n8n, LLM APIs, scheduled agents, React and Node.js; they count full-stack years, not AI years.", "researchNote": "LinkedIn post, 28 Dec 2026, 1 reaction. 2 openings, Monday to Saturday. n8n, LLM agents, RAG, MCP servers. Gaps: RAG and MCP servers. They want a short description of one agent or automation you built. Email in the private list. Worth applying now, not later.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-cybologics-ai-ml-engineer-2026-12-29", "name": "Umar Farooq", "company": "Cybologics Solutions", "title": "AI/ML Engineer", "region": "Lahore · Gulberg III · on-site · 1-2 yrs", "linkedin": "https://www.linkedin.com/in/umar-farooq-a17905217/", "status": "Draft ready", "angle": "AI features shipped in 2 products, and direct work with foreign clients.", "researchNote": "LinkedIn post, 28 Dec 2026, 5 reactions. Python, machine learning frameworks, deep learning, data preparation. Gaps: Python and model training. A stretch. Email in the private list.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "tanzeel-hassan-innovage-2026-12-30", "name": "Tanzeel Hassan", "company": "Innovage.io", "title": "Job poster · Senior Software Engineer (2+ years)", "region": "Lahore · starts remote", "linkedin": "https://www.linkedin.com/in/tanzeel-hassan-1877a7154/", "status": "Sent", "angle": "Node.js, Express, React and PostgreSQL for Canadian clients; Hopn is a Toronto company", "researchNote": "LinkedIn job 4505013152, about 21 h old on Dec 30, 32 applicants, no longer taking applications there. Their careers page asks for resumes by email (email in the private list). Gaps: Redis queues, Playwright, SOAP, Linux servers.", "message": "Emailed on Dec 30 with the full stack CV.", "shared": "Full stack CV"},
  {"id": "subtain-ishfaq-ashlar-2026-12-30", "name": "Subtain Ishfaq", "company": "ASHLAR", "title": "CEO · AI-Native Full Stack Engineer", "region": "Lahore · on-site", "linkedin": "https://www.linkedin.com/in/subtainishfaq/", "status": "Sent", "angle": "React plus React Native with Claude Code every day: two live apps, repocards, Claude Code 101", "researchNote": "His LinkedIn post, about 18 h old on Dec 30, 19 reactions; the job page closed at 31 applicants. The post says 1-2 years, the job page says 5+. Gaps: strong Python, CI/CD, Docker, AWS/Azure. General email in the private list.", "message": "Emailed on Dec 30 with the full stack CV.", "shared": "Full stack CV"},
  {"id": "hussain-hanif-trot-tk-2026-12-30", "name": "Hussain Hanif", "company": "Trot Tk", "title": "Founder & CEO · Mid Level Full Stack Engineer", "region": "Lahore · on-site", "linkedin": "https://www.linkedin.com/jobs/view/4505092628/", "status": "Sent", "angle": "React, Next.js, Node.js and AI-assisted work that reached production", "researchNote": "LinkedIn job, about 13 h old on Dec 30, 43 applicants, no longer taking applications there. Gaps: CI/CD, tests, cloud. General email in the private list.", "message": "Emailed on Dec 30 with the full stack CV.", "shared": "Full stack CV"},
  {"id": "hiring-team-hubble42-2026-12-30", "name": "Hiring team", "company": "Hubble42", "title": "Associate Software Engineer", "region": "Lahore · Johar Town, on-site", "linkedin": "https://www.linkedin.com/company/nokri-community/", "status": "Sent", "angle": "Node.js, Next.js/React, SQL and NoSQL, AI tools daily; ask for a mid-level seat", "researchNote": "Shared by Nokri Community, about 19 h old on Dec 30, 2 reactions, 6 months to 1 year asked (email in the private list). He applied here once in February 2025.", "message": "Emailed on Dec 30 with the full stack CV.", "shared": "Full stack CV"},
  {"id": "sanyha-maleek-cybint-labs-2026-12-30", "name": "Sanyha Maleek", "company": "Cybint Labs", "title": "Job poster · AI-Native Full Stack Developer", "region": "Islamabad · hybrid", "linkedin": "https://www.linkedin.com/jobs/view/4505309764/", "status": "Draft ready", "angle": "MERN, React Native, Claude Code and store publishing in one role", "researchNote": "LinkedIn job, about 8 h old on Dec 30, 2-3 years, 32 applicants, no longer taking applications there. No email published; message the poster. New company, website not live yet. Gap: AWS.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "ai-ajaia-junior-ai-engineer-2026-12-30", "name": "Hiring team", "company": "AJAIA", "title": "Junior AI Engineer", "region": "Remote · check location", "linkedin": "https://apply.workable.com/j/E67B131489", "status": "Draft ready", "angle": "React/Next.js, Node.js and LLM APIs already cover the required list", "researchNote": "Careers page (first published Nov 9), shared on LinkedIn Dec 29. 0-2 years or a strong portfolio. Listed under New York with approved hiring locations; a Pakistani board lists it for Pakistan. New York hours. Gaps: RAG, AWS. Form only.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-hr-ways-ai-automation-engineer-2026-12-30", "name": "Hiring team", "company": "HR Ways (recruiter)", "title": "AI Automation Engineer (n8n)", "region": "Karachi · on-site", "linkedin": "https://www.careers-page.com/hr-ways-3/job/W333X43W", "status": "Draft ready", "angle": "n8n, LLM APIs, scheduled agents and REST APIs; no Python asked", "researchNote": "Careers page, no date, read Dec 30. 1-2 years of automation work. Gaps: ElevenLabs and voice tools. Email in the private list.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-recurso-labs-ai-engineer-2026-12-30", "name": "Laiba Rasheed", "company": "Recurso Labs", "title": "HR · AI Engineer", "region": "Lahore · on-site", "linkedin": "https://www.linkedin.com/in/laiba-rasheed-28b423334/", "status": "Draft ready", "angle": "LLM APIs and AI features shipped in two products", "researchNote": "LinkedIn post, about 20 h old on Dec 30, 164 reactions. At least 3 months of AI experience. Gap: Python. Email in the private list; it is not on the company domain, so confirm first.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-h2o-labs-ai-ml-engineer-2026-12-30", "name": "Haima Nadeem", "company": "H2O Labs", "title": "HR · AI/ML Engineer (client-facing)", "region": "Lahore · 5 PM-2 AM", "linkedin": "https://www.linkedin.com/in/haima-nadeem-550809387/", "status": "Draft ready", "angle": "Client calls plus LLM features; half the job is communication", "researchNote": "LinkedIn post, about 11 h old on Dec 30, 26 reactions. 1-2 years of AI/ML. Apply with the Google Form in the post. Gap: hands-on machine learning.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "hiring-team-suborder-2026-12-31", "name": "Hiring team", "company": "SubOrder", "title": "Freelance Developer (React Native, Supabase)", "region": "Remote · Freelance", "linkedin": "https://www.linkedin.com/company/suborder-in/", "status": "Sent", "angle": "Two live React Native apps, plus Expo and Supabase in LenaDena", "researchNote": "LinkedIn post, about 8 h old on Dec 31, 9 reactions. Email in the private list, also on their contact page. Gaps: Twilio, Wix Studio, DPDP Act.", "message": "Emailed on Dec 31 with the React Native CV.", "shared": "React Native CV"},
  {"id": "hiring-team-dev3-2026-12-31", "name": "Hiring team", "company": "DEV3 Technologies", "title": "Full Stack Developer (freelance or full-time)", "region": "Remote · any location", "linkedin": "https://www.linkedin.com/company/dev3-technologies/", "status": "Sent", "angle": "React/Next.js with Node.js and MongoDB, their first stack option", "researchNote": "LinkedIn post, about 7 h old on Dec 31, 1 reaction, at least 1 year asked. Email in the private list, also on their website. Gaps: PHP/Laravel, MySQL.", "message": "Emailed on Dec 31 with the full stack CV.", "shared": "Full stack CV"},
  {"id": "hiring-team-valence-2026-12-31", "name": "Hiring team", "company": "Valence Software Solutions", "title": "Full Stack Engineer (junior to senior)", "region": "Remote · worldwide", "linkedin": "https://www.linkedin.com/company/valencesoftwaresolutions/", "status": "Draft ready", "angle": "TypeScript, React and AI features; ask for a named project before anything else", "researchNote": "LinkedIn post, about 12 h old on Dec 31, 53 reactions. Check first: 87 followers, no employees on LinkedIn, no founder named on their site, and they also run certificate internships. Email in the private list.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "ai-remington-pharma-junior-ai-engineer-2026-12-31", "name": "Hiring team", "company": "Remington Pharma", "title": "Junior AI Engineer", "region": "Lahore · on-site", "linkedin": "https://www.linkedin.com/jobs/view/4506514038/", "status": "Draft ready", "angle": "TypeScript is accepted in place of Python, and LLM APIs are already your work", "researchNote": "LinkedIn job, about 20 h old on Dec 31. 0-1 year. Wants LLM APIs, tool calling, structured outputs, SQL, Git. Gaps: tool calling and structured outputs in depth, tests. No email published; apply through Taraki.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-technosoft-claude-certified-developer-2026-12-31", "name": "Hiring team", "company": "Technosoft Solutions", "title": "Claude Certified Developer", "region": "Lahore · Faisal Town, on-site", "linkedin": "https://www.linkedin.com/company/technosoft-solutions_2/", "status": "Draft ready", "angle": "MERN is accepted and Claude Code is daily work, but the certificate comes first", "researchNote": "LinkedIn post, about 15 h old on Dec 31, 15 reactions. Up to 4 years. The Claude Certified Developer certificate is mandatory; Claude Code 101 and Claude 101 are course certificates, so do not apply without it. Gaps: MCP, agents with tool use. Email in the private list.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-zeta-technologies-ai-engineer-2026-12-31", "name": "Hiring team", "company": "Zeta Technologies", "title": "AI Engineer", "region": "Islamabad · I-9/3, on-site", "linkedin": "https://www.linkedin.com/jobs/view/4507535525/", "status": "Draft ready", "angle": "React/Next.js, REST APIs and AI features shipped in two products", "researchNote": "LinkedIn job, about 4 h old on Dec 31, 73 applicants. At least 2 years of software work. Gaps: strong Python (FastAPI or Django), RAG. No email published; apply on LinkedIn.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-pavago-full-stack-ai-engineer-2026-12-31", "name": "Hiring team", "company": "Pavago", "title": "Full-Stack AI Engineer", "region": "Remote · Pakistan · US hours", "linkedin": "https://apply.workable.com/pavago/j/8F3AB92CEC/", "status": "Draft ready", "angle": "React/Next.js, TypeScript and LLM features; already in their system for two other roles", "researchNote": "Posted Dec 27, open until Jan 25. 3+ years. Gaps: strong Python, RAG with vector databases, Docker/Kubernetes, cloud. Form only. Finish the intro video for their other role first.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-wispa-digital-ai-engineering-trainee-2026-12-31", "name": "Minam Ullah", "company": "Wispa Digital", "title": "Senior Full-Stack AI Engineer · AI Engineering Trainee", "region": "Islamabad · Blue Area, on-site", "linkedin": "https://www.linkedin.com/in/minam-ullah/", "status": "Draft ready", "angle": "LLM features, n8n and agents, in a trainee seat", "researchNote": "LinkedIn post, about 10 h old on Dec 31, 10 reactions. Fresh graduates with strong Python basics. Gaps: Python, RAG, MCP servers. Trainee level, so pay will be low. Email in the private list.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "hiring-team-dubaidata-2027-01-01", "name": "Hiring team", "company": "DubaiData", "title": "Frontend Developer (Next.js)", "region": "Remote · 3-5 years", "linkedin": "https://www.linkedin.com/in/rohitjaiswal0704/", "status": "Draft ready", "angle": "React, Next.js, TypeScript and live dashboards; ask who runs the company before sending a CV", "researchNote": "LinkedIn post by a job-sharing account, a few minutes old on Jan 1. Check first: the site sells \"units\" as protection against inflation, and no company page or named founder was found. Email in the private list.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "ai-km-ashraf-ai-automation-engineer-2027-01-01", "name": "Suleman Khan", "company": "KM Ashraf & Sons", "title": "Head HR · AI Automation Engineer", "region": "Pakistan · city not stated", "linkedin": "https://www.linkedin.com/in/suleman-khan-513560b3/", "status": "Draft ready", "angle": "n8n, LLM APIs and scheduled agents for a garment maker starting its AI department", "researchNote": "LinkedIn post, about 11 h old on Jan 1, 4 reactions. Years not stated. Wants Python, SQL, Power BI, APIs and AI tools. Gaps: Python, Power BI, manufacturing. Email in the private list.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-innovation-insight-ai-engineer-2027-01-01", "name": "Hiring team", "company": "Innovation Insight", "title": "AI Engineer", "region": "Lahore · on-site", "linkedin": "https://innovation-insight.careers-page.com/jobs/3065ae72-08d2-4483-bd42-76df2ab8ff2e", "status": "Draft ready", "angle": "n8n automation plus LLM features shipped in two products", "researchNote": "Shared on LinkedIn about 16 h before the Jan 1 scan. No minimum years. Wants Python, RAG, fine-tuning, agents, n8n and Make.com in production. Gaps: Python, RAG, fine-tuning, Make.com. Apply through the form on their careers page.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "ai-tehreem-ashfaq-ai-ml-client-facing-2027-01-01", "name": "Tehreem Ashfaq", "company": "Company not named (via Tehreem Ashfaq)", "title": "Talent Acquisition Specialist · AI/ML Engineer, client-facing", "region": "Lahore · on-site, 7 PM-4 AM", "linkedin": "https://www.linkedin.com/in/tehreem-ashfaq-03812a299/", "status": "Draft ready", "angle": "Client-facing work and LLM features", "researchNote": "LinkedIn post, about 10 h old on Jan 1, 19 reactions. 2-4 years. Wants Python, machine learning, LLMs, agents, RAG, and closing deals on client calls. Gaps: Python, RAG, machine learning. Google Form only; ask which company it is.", "message": "Not drafted: email after your AI-engineering prep. The contact email is in your private list (Career/Job-Outreach/AI-Engineering-Posts.md).", "shared": "Nothing sent", "track": "ai-engineering"},
  {"id": "myto-frontend-ui-ux-freelance-2027-01-02", "name": "Hiring team", "company": "Myto", "title": "Front-End UI/UX Developer (freelance)", "region": "Remote · any country · ongoing", "linkedin": "https://aicodejobs.com/jobs/front-end-uiux-developer-9891068844", "status": "Draft ready", "angle": "React, TypeScript, Next.js and Claude Code are all on their list, and you built 100+ screens at Hopn.", "researchNote": "Posted Dec 31 on AiCodeJobs, shared on LinkedIn about 5 h before the Jan 2 scan, 2 reactions. Makes AI video, voice and cartoon tools. First task: a video library that also works on a phone. Applying needs a free Builder profile and a link to a screen you designed and built.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "ignitorz-abdul-moiz-rana-2027-01-02", "name": "Abdul Moiz Rana", "company": "Ignitorz", "title": "Founder (hiring a MERN developer for a new SaaS product)", "region": "Lahore · or remote in Pakistan", "linkedin": "https://www.linkedin.com/in/abdul-moiz-rana-a6a239297/", "status": "Draft ready", "angle": "Same stack (React, Node.js, MongoDB, PostgreSQL), and you already own features from database to release.", "researchNote": "LinkedIn post, about 16 h old on Jan 2, 9 reactions, 20 comments. Early stage. No pay stated and \"equity-friendly\", so ask about monthly pay first; no unpaid work. Route: comment or DM.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "chinclin-pacific-clinton-evuru-2027-01-02", "name": "Clinton Evuru", "company": "Chinclin Pacific", "title": "Founder (hiring a React Native or Flutter developer)", "region": "Nigeria-based company · check if Pakistan is accepted", "linkedin": "https://www.linkedin.com/in/clintonevuru1/", "status": "Draft ready", "angle": "Customer and field-agent apps are close to the Passenger and Driver apps you released at Hopn.", "researchNote": "LinkedIn post, about 13 h old on Jan 2, 6 reactions. Founding team of 3-4. Promises a paid test task. Apply link is in the first comment, or DM.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
  {"id": "clearforge-group-ai-native-software-engineer-2027-01-02", "name": "Hiring team", "company": "Clearforge Group", "title": "AI-Native Software Engineer", "region": "Remote · full-time or contract", "linkedin": "https://clearforgegroup.xyz/careers/ai-native-software-engineer", "status": "Draft ready", "angle": "Daily work with Claude Code, and repocards as proof of work.", "researchNote": "LinkedIn post, about 22 h old on Jan 2, 5 reactions. Check first: no pay and no founder's name on the careers pages. Asks for 0-2 years or shipped projects and hands-on AWS (a gap). Google Form with Google sign-in.", "message": "Not drafted: write 4–5 lines in your own words (see angle)", "shared": "Nothing sent"},
];

const stageTone: Record<Stage, string> = {
  Applied: "applied",
  "Awaiting reply": "waiting",
  Interview: "interview",
  Offer: "offer",
  Rejected: "rejected",
  Closed: "closed",
  Draft: "draft"
};

function formatDate(value: string) {
  if (!value || Number.isNaN(new Date(`${value}T12:00:00`).getTime())) return "—";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${value}T12:00:00`));
}

function StageBadge({ stage }: { stage: Stage }) {
  return <span className={`badge ${stageTone[stage]}`}>{stage}</span>;
}

function OutreachBadge({ status }: { status: OutreachStatus }) {
  const tone = status === "Sent" ? "sent" : status === "Replied" ? "replied" : status === "Not a fit" ? "not-fit" : "draft";
  return <span className={`badge outreach-${tone}`}>{status}</span>;
}

function LinkedinLink({ href }: { href: string }) {
  if (!href) return null;
  return <a className="linkedin-link" href={href} target="_blank" rel="noreferrer" aria-label="Open LinkedIn profile"><span>in</span> LinkedIn</a>;
}

export default function Home() {
  const [applications, setApplications] = useState<Application[]>(seededApplications);
  const [outreach, setOutreach] = useState<Outreach[]>(seededOutreach);
  const [view, setView] = useState<View>("applications");
  const [selectedId, setSelectedId] = useState("");
  const [selectedOutreachId, setSelectedOutreachId] = useState("");
  const [filter, setFilter] = useState<"All" | Stage>("All");
  const [query, setQuery] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("application-ledger");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Application[];
        if (Array.isArray(parsed) && parsed.length) {
          const latestGlitchDevs = seededApplications.find((application) => application.id === "glitch-devs-frontend-developer");
          const migratedApplications = parsed.map((application) => {
            if (application.id === "glitch-devs-frontend-developer" && latestGlitchDevs) return { ...application, ...latestGlitchDevs };
            const seeded = seededApplications.find((candidate) => candidate.id === application.id);
            // Pull in updates made to the seed later (new activity such as a reply or rejection).
            return seeded && seeded.activity.length > application.activity.length
              ? { ...application, stage: seeded.stage, nextAction: seeded.nextAction, due: seeded.due, notes: seeded.notes, activity: seeded.activity }
              : application;
          });
          const newSeededApplications = seededApplications.filter((seeded) => !migratedApplications.some((savedApplication) => savedApplication.id === seeded.id));
          setApplications([...newSeededApplications, ...migratedApplications]);
        }
      } catch {
        // Keep the starter data if a saved record is invalid.
      }
    }
    const savedOutreach = window.localStorage.getItem("application-ledger-outreach");
    if (savedOutreach) {
      try {
        const parsed = JSON.parse(savedOutreach) as Outreach[];
        if (Array.isArray(parsed) && parsed.length) {
          const migratedOutreach = parsed.map((savedContact) => {
            const seeded = seededOutreach.find((candidate) => candidate.id === savedContact.id);
            if (seeded && seeded.status !== "Draft ready" && savedContact.status === "Draft ready") {
              return { ...savedContact, status: seeded.status, message: seeded.message, shared: seeded.shared };
            }
            // A note drafted later replaces the "Not drafted" placeholder.
            return seeded && savedContact.status === "Draft ready" && savedContact.message.startsWith("Not drafted") && !seeded.message.startsWith("Not drafted")
              ? { ...savedContact, message: seeded.message }
              : savedContact;
          });
          const newSeededOutreach = seededOutreach.filter((seeded) => !migratedOutreach.some((savedContact) => savedContact.id === seeded.id));
          setOutreach([...newSeededOutreach, ...migratedOutreach]);
        }
      } catch {
        // Keep the researched starter outreach if a saved record is invalid.
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("application-ledger", JSON.stringify(applications));
  }, [applications, hydrated]);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem("application-ledger-outreach", JSON.stringify(outreach));
  }, [outreach, hydrated]);

  const selected = applications.find((application) => application.id === selectedId);
  const selectedOutreach = outreach.find((contact) => contact.id === selectedOutreachId);
  const visibleApplications = useMemo(() => applications.filter((application) => {
    const matchesFilter = filter === "All" || application.stage === filter;
    const subject = `${application.company} ${application.role} ${application.location}`.toLowerCase();
    return matchesFilter && subject.includes(query.toLowerCase());
  }), [applications, filter, query]);

  const applied = applications.filter((application) => application.stage === "Applied" || application.stage === "Awaiting reply").length;
  const interviews = applications.filter((application) => application.stage === "Interview").length;
  const responseRate = applications.length ? Math.round((interviews / applications.filter((application) => application.stage !== "Draft" && application.stage !== "Closed").length || 0) * 100) : 0;
  const upcoming = applications.filter((application) => application.due && application.stage !== "Rejected" && application.stage !== "Closed").sort((a, b) => (a.due ?? "").localeCompare(b.due ?? ""));
  const founderOutreach = outreach.filter((contact) => contact.track !== "ai-engineering");
  const aiPosts = outreach.filter((contact) => contact.track === "ai-engineering");
  const readyOutreach = founderOutreach.filter((contact) => contact.status === "Draft ready").length;
  const sentOutreach = founderOutreach.filter((contact) => contact.status === "Sent" || contact.status === "Replied").length;
  const aiToEmail = aiPosts.filter((contact) => contact.status === "Draft ready").length;
  const aiEmailed = aiPosts.filter((contact) => contact.status === "Sent" || contact.status === "Replied").length;
  const aiNotEligible = aiPosts.filter((contact) => contact.status === "Not a fit").length;
  const visibleOutreach = view === "ai" ? aiPosts : founderOutreach;

  function updateSelected(update: Partial<Application>, activityText?: string) {
    if (!selected) return;
    setApplications((current) => current.map((application) => application.id === selected.id ? {
      ...application,
      ...update,
      activity: activityText ? [{ date: "Today", text: activityText }, ...application.activity] : application.activity
    } : application));
  }

  function addApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const company = String(data.get("company") || "").trim();
    const role = String(data.get("role") || "").trim();
    if (!company || !role) return;
    const application: Application = {
      id: crypto.randomUUID(),
      company,
      role,
      location: String(data.get("location") || "Remote").trim(),
      source: String(data.get("source") || "Direct application").trim(),
      stage: String(data.get("stage") || "Draft") as Stage,
      appliedOn: String(data.get("appliedOn") || new Date().toISOString().slice(0, 10)),
      compensation: String(data.get("compensation") || "").trim() || undefined,
      link: String(data.get("link") || "").trim() || undefined,
      nextAction: String(data.get("nextAction") || "Add a next action").trim(),
      due: String(data.get("due") || "") || undefined,
      notes: String(data.get("notes") || "").trim(),
      activity: [{ date: "Today", text: "Application added to the ledger" }]
    };
    setApplications((current) => [application, ...current]);
    setSelectedId(application.id);
    setIsAdding(false);
  }

  function updateOutreachStatus(status: OutreachStatus) {
    if (!selectedOutreach) return;
    setOutreach((current) => current.map((contact) => contact.id === selectedOutreach.id ? { ...contact, status } : contact));
  }

  return (
    <main>
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">A</span><span>Application Ledger</span></div>
        <p className="sidebar-copy">A deliberate record of your search, so every follow-up has a reason.</p>
        <nav>
          <button className={view === "applications" && filter === "All" ? "nav-item active" : "nav-item"} onClick={() => { setView("applications"); setFilter("All"); setSelectedOutreachId(""); }}><span>▦</span> All applications <b>{applications.length}</b></button>
          <button className={view === "applications" && filter === "Interview" ? "nav-item active" : "nav-item"} onClick={() => { setView("applications"); setFilter("Interview"); setSelectedOutreachId(""); }}><span>◌</span> Interviews <b>{interviews}</b></button>
          <button className={view === "outreach" ? "nav-item active" : "nav-item"} onClick={() => { setView("outreach"); setSelectedId(""); }}><span>↗</span> Founder outreach <b>{readyOutreach}</b></button>
          <button className={view === "ai" ? "nav-item active" : "nav-item"} onClick={() => { setView("ai"); setSelectedId(""); setSelectedOutreachId(""); }}><span>✦</span> AI engineering posts <b>{aiToEmail}</b></button>
        </nav>
        <div className="sidebar-bottom">
          <div className="quiet-note"><span className="dot" /> Your data stays in this browser</div>
          <button className="add-button" onClick={() => setIsAdding(true)}>+ Add application</button>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">{view === "applications" ? "YOUR JOB SEARCH" : view === "ai" ? "AI ENGINEERING POSTS" : "OUTREACH PIPELINE"}</p>
            <h1>{view === "applications" ? "Keep the search moving." : view === "ai" ? "Saved now, emailed when you're ready." : "Start useful conversations."}</h1>
          </div>
          {view === "applications" && <button className="add-button top-add" onClick={() => setIsAdding(true)}>+ Add application</button>}
        </header>

        <section className="metrics" aria-label={view === "applications" ? "Application statistics" : view === "ai" ? "AI engineering post statistics" : "Outreach statistics"}>
          {view === "applications" ? <>
            <article><span>Total tracked</span><strong>{applications.length}</strong><small>Every opportunity in one place</small></article>
            <article><span>Active applications</span><strong>{applied}</strong><small>Applied or waiting for a reply</small></article>
            <article><span>Interview rate</span><strong>{responseRate}%</strong><small>Interviews from submitted applications</small></article>
            <article><span>Next follow-up</span><strong>{upcoming[0]?.due ? formatDate(upcoming[0].due).replace(", 2026", "") : "—"}</strong><small>{upcoming[0]?.company ?? "No follow-ups scheduled"}</small></article>
          </> : view === "ai" ? <>
            <article><span>Posts saved</span><strong>{aiPosts.length}</strong><small>Entry-level AI engineering roles</small></article>
            <article><span>To email later</span><strong>{aiToEmail}</strong><small>Eligible; nothing sent yet</small></article>
            <article><span>Emailed</span><strong>{aiEmailed}</strong><small>Update only after a real send</small></article>
            <article><span>Not eligible</span><strong>{aiNotEligible}</strong><small>Location or citizenship rules out applying</small></article>
          </> : <>
            <article><span>Researched contacts</span><strong>{founderOutreach.length}</strong><small>Public founder and product-lead profiles</small></article>
            <article><span>Drafts ready</span><strong>{readyOutreach}</strong><small>Personalized; no message sent yet</small></article>
            <article><span>Contacted</span><strong>{sentOutreach}</strong><small>Update only after a real send</small></article>
            <article><span>Shared with each</span><strong>GitHub</strong><small>No CV attached unless you choose to send it</small></article>
          </>}
        </section>

        {view === "applications" ? <section className="board">
          <div className="board-header">
            <div>
              <h2>Applications</h2>
              <p>{visibleApplications.length} shown · updated as things actually happen</p>
            </div>
            <label className="search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search company or role" /></label>
          </div>
          <div className="filters" role="tablist" aria-label="Filter applications">
            {(["All", ...stages] as const).map((stage) => <button key={stage} onClick={() => setFilter(stage)} className={filter === stage ? "filter selected" : "filter"}>{stage}</button>)}
          </div>
          <div className="application-list">
            {visibleApplications.map((application) => (
              <button key={application.id} onClick={() => { setSelectedId(application.id); setSelectedOutreachId(""); }} className={selected?.id === application.id ? "application-row selected" : "application-row"}>
                <div className="company-avatar">{application.company.slice(0, 1)}</div>
                <div className="application-main"><strong>{application.company}</strong><span>{application.role}</span></div>
                <div className="application-location">{application.location}</div>
                <div className="application-date">{formatDate(application.appliedOn)}</div>
                <StageBadge stage={application.stage} />
                <span className="chevron">›</span>
              </button>
            ))}
            {!visibleApplications.length && <div className="empty-state">Nothing matches this view. Try another filter or add a new opportunity.</div>}
          </div>
        </section> : <section className="outreach-board">
          <div className="board-header outreach-header">
            <div>
              <h2>{view === "ai" ? "Entry-level AI engineering posts" : "Founder & product outreach"}</h2>
              <p>{view === "ai" ? `${aiPosts.length} saved while you prepare. Contact emails are kept in your private list, not in this public app.` : "Ten researched targets. Each note leads with useful delivery skills, not a generic request for a job."}</p>
            </div>
            <span className="research-label">{view === "ai" ? "EMAIL LATER" : "PUBLIC RESEARCH"}</span>
          </div>
          <div className="outreach-list">
            {visibleOutreach.map((contact) => <div key={contact.id} role="button" tabIndex={0} className={selectedOutreach?.id === contact.id ? "outreach-row selected" : "outreach-row"} onClick={() => { setSelectedOutreachId(contact.id); setSelectedId(""); }} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedOutreachId(contact.id); setSelectedId(""); } }}>
              <div className="company-avatar">{contact.name.slice(0, 1)}</div>
              <div className="outreach-person"><strong>{contact.name}</strong><span>{contact.title} · {contact.company}</span></div>
              <div className="outreach-angle">{contact.angle}</div>
              <OutreachBadge status={contact.status} />
              <LinkedinLink href={contact.linkedin} />
              <span className="chevron">›</span>
            </div>)}
          </div>
        </section>}
      </section>

      {selected && <aside className="detail-panel">
        <div className="detail-header"><button className="icon-button" onClick={() => setSelectedId("")} aria-label="Close details">×</button><StageBadge stage={selected.stage} /></div>
        <div className="detail-title"><div className="company-avatar large">{selected.company.slice(0, 1)}</div><div><p className="eyebrow">{selected.source}</p><h2>{selected.company}</h2><p>{selected.role}</p></div></div>
        <div className="detail-meta"><span>⌖ {selected.location}</span><span>◷ Started {formatDate(selected.appliedOn)}</span></div>
        <label className="field-label">CURRENT STAGE<select value={selected.stage} onChange={(event) => updateSelected({ stage: event.target.value as Stage }, `Stage changed to ${event.target.value}`)}>{stages.map((stage) => <option key={stage}>{stage}</option>)}</select></label>
        <section className="next-card"><p className="eyebrow">NEXT ACTION</p><strong>{selected.nextAction}</strong>{selected.due && <span>Due {formatDate(selected.due)}</span>}</section>
        <section className="detail-section"><div className="section-heading"><h3>Application record</h3>{selected.link && <a href={selected.link} target="_blank" rel="noreferrer">Open listing ↗</a>}</div>
          <dl><div><dt>Compensation</dt><dd>{selected.compensation || "Not recorded"}</dd></div><div><dt>Contact</dt><dd>{selected.contact || "Not recorded"}</dd></div></dl>
        </section>
        <section className="detail-section"><div className="section-heading"><h3>Notes</h3><button className="text-button" onClick={() => { const note = window.prompt("Update notes", selected.notes); if (note !== null) updateSelected({ notes: note }, "Notes updated"); }}>Edit</button></div><p className="notes">{selected.notes || "No notes yet."}</p></section>
        <section className="detail-section timeline"><h3>Activity</h3>{selected.activity.map((item, index) => <div className="timeline-item" key={`${item.date}-${index}`}><span className="timeline-dot" /><div><strong>{item.text}</strong><small>{item.date}</small></div></div>)}</section>
      </aside>}

      {selectedOutreach && <aside className="detail-panel outreach-detail">
        <div className="detail-header"><button className="icon-button" onClick={() => setSelectedOutreachId("")} aria-label="Close outreach details">×</button><OutreachBadge status={selectedOutreach.status} /></div>
        <div className="detail-title"><div className="company-avatar large">{selectedOutreach.name.slice(0, 1)}</div><div><p className="eyebrow">{selectedOutreach.company}</p><h2>{selectedOutreach.name}</h2><p>{selectedOutreach.title}</p></div></div>
        <div className="detail-meta"><span>⌖ {selectedOutreach.region}</span><span>◷ Research added Sep 22, 2026</span></div>
        <label className="field-label">OUTREACH STATUS<select value={selectedOutreach.status} onChange={(event) => updateOutreachStatus(event.target.value as OutreachStatus)}>{(["Draft ready", "Sent", "Replied", "Not a fit"] as OutreachStatus[]).map((status) => <option key={status}>{status}</option>)}</select></label>
        <section className="next-card"><p className="eyebrow">WHY THIS IS RELEVANT</p><strong>{selectedOutreach.angle}</strong><span>{selectedOutreach.researchNote}</span></section>
        <section className="detail-section"><div className="section-heading"><h3>Profile & materials</h3><LinkedinLink href={selectedOutreach.linkedin} /></div><dl><div><dt>Message attachment</dt><dd>{selectedOutreach.shared}</dd></div><div><dt>Public work link</dt><dd><a href={githubProfile} target="_blank" rel="noreferrer">HuzaifaBinShahid ↗</a></dd></div></dl></section>
        <section className="detail-section message-draft"><div className="section-heading"><h3>Message draft</h3><button className="text-button" onClick={() => navigator.clipboard?.writeText(selectedOutreach.message)}>Copy</button></div><p>{selectedOutreach.message}</p><small>Draft only — it has not been sent. Review the profile and message before contacting anyone.</small></section>
      </aside>}

      {isAdding && <div className="modal-backdrop" role="presentation"><form className="add-modal" onSubmit={addApplication}>
        <div className="modal-heading"><div><p className="eyebrow">NEW RECORD</p><h2>Add an application</h2></div><button type="button" className="icon-button" onClick={() => setIsAdding(false)}>×</button></div>
        <div className="form-grid"><label>Company<input name="company" required placeholder="e.g. Acme" /></label><label>Role<input name="role" required placeholder="e.g. Frontend Engineer" /></label><label>Location<input name="location" placeholder="Remote · Pakistan" /></label><label>Source<input name="source" placeholder="Company site, referral…" /></label><label>Stage<select name="stage" defaultValue="Draft">{stages.map((stage) => <option key={stage}>{stage}</option>)}</select></label><label>Applied on<input name="appliedOn" type="date" defaultValue={new Date().toISOString().slice(0, 10)} /></label><label>Compensation<input name="compensation" placeholder="PKR 180,000/month" /></label><label>Follow-up due<input name="due" type="date" /></label><label className="wide">Job link<input name="link" type="url" placeholder="https://" /></label><label className="wide">Next action<input name="nextAction" placeholder="What needs to happen next?" /></label><label className="wide">Notes<textarea name="notes" rows={3} placeholder="Why this role matters, hiring contact, concerns…" /></label></div>
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setIsAdding(false)}>Cancel</button><button className="add-button" type="submit">Add to ledger</button></div>
      </form></div>}
    </main>
  );
}
