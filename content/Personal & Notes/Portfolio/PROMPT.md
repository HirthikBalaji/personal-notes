# MASTER PROMPT: Build an Immersive 3D AI-Powered Personal Portfolio Website

## 1. PROJECT OBJECTIVE

Build a premium, modern, highly interactive personal portfolio website featuring a realistic 3D digital representation of me.

I will provide two attachments:

1. My professional resume (PDF/DOCX).
    
2. A photograph of myself.
    

Your responsibility is to analyze both attachments and build a complete portfolio website that represents my professional identity, technical expertise, projects, research interests, achievements, and personality.

The website must feel like an interactive digital experience rather than a conventional portfolio template.

**Core concept:** A personal digital twin that welcomes visitors, introduces me through speech, follows their cursor with its eyes and head, and provides an immersive experience while they explore my portfolio.

Do not generate a generic developer portfolio. Build something distinctive, sophisticated, and technically impressive.

---

## 2. DESIGN DIRECTION

Create a visually stunning, premium portfolio inspired by modern interactive digital experiences.

### Visual identity

- Minimalistic but technologically sophisticated.
    
- Dark background with carefully selected accent colors.
    
- Premium typography.
    
- Smooth transitions and micro-interactions.
    
- Elegant glassmorphism where appropriate.
    
- Subtle gradients and ambient lighting.
    
- Professional spacing and visual hierarchy.
    
- Responsive across desktop, tablet, and mobile.
    

### Suggested aesthetic

- Background: Deep charcoal / near-black.
    
- Primary accent: Electric blue or cyan.
    
- Secondary accent: Soft violet.
    
- Typography: Modern geometric sans-serif.
    
- 3D lighting: Soft studio lighting with subtle rim illumination.
    

Avoid:

- Excessive neon effects.
    
- Unnecessary glowing borders.
    
- Generic AI-generated landing-page layouts.
    
- Excessive animations that compromise performance.
    
- Cluttered layouts.
    

---

## 3. HERO SECTION — INTERACTIVE 3D DIGITAL TWIN

This is the most important feature.

Create a realistic 3D avatar based on my uploaded photograph.

### 3.1 3D Model Generation

Use my photograph as the visual reference for the 3D character.

Requirements:

- Preserve my recognizable facial characteristics.
    
- Create a realistic human-like 3D character.
    
- Natural facial proportions.
    
- Realistic skin materials and textures.
    
- Proper hair representation.
    
- Professional clothing.
    
- Natural lighting and shadows.
    

Preferred technologies:

- Three.js.
    
- React Three Fiber.
    
- Drei.
    
- GLTF / GLB model format.
    
- Blender-generated model if necessary.
    

If a true 3D model cannot be generated directly from the photograph, establish a suitable production workflow for creating or importing one. Do not pretend that a flat photograph is a genuine 3D model.

### 3.2 Cursor Tracking — Eye and Head Movement

The 3D character must continuously observe the visitor's cursor.

Implement:

- Eye tracking.
    
- Head rotation.
    
- Subtle neck movement.
    
- Natural gaze transitions.
    
- Smooth interpolation.
    
- Idle blinking.
    
- Subtle breathing animation.
    

Behavior:

When the visitor moves their cursor:

1. Calculate the cursor's normalized screen coordinates.
    
2. Convert the coordinates into a target gaze direction.
    
3. Rotate the character's eyes toward the cursor.
    
4. Gradually rotate the head toward the cursor.
    
5. Smooth the movement using interpolation or damped motion.
    
6. Avoid unnatural or excessive head rotation.
    

When the cursor disappears or becomes inactive:

- Return the character's gaze toward the visitor.
    
- Maintain a natural idle animation.
    

The character must never exhibit robotic or sudden movements.

### 3.3 Facial Expressions

Implement subtle expressions:

- Natural blinking.
    
- Slight smile.
    
- Neutral idle expression.
    
- Speaking expression.
    
- Smooth transitions between expressions.
    

If facial blendshapes are available, use them for animation.

---

## 4. VOICE INTRODUCTION — AUTOMATIC BIO PRESENTATION

When the website initially loads, the digital twin should introduce me by speaking my professional biography.

This is a critical feature.

### Expected experience

1. Website loads.
    
2. 3D character appears.
    
3. A subtle welcome animation plays.
    
4. The character begins speaking my introduction.
    
5. The character's facial movements synchronize with the speech.
    
6. A caption displays the spoken introduction.
    
7. After the introduction, the character returns to idle mode.
    

### Speech implementation

Use:

- Web Speech API (`speechSynthesis`) as the initial implementation.
    
- Speech synthesis voice selection.
    
- Configurable voice, pitch, rate, and volume.
    
- A reusable speech controller.
    

IMPORTANT BROWSER CONSTRAINT:

Modern browsers may block automatic audio playback until the visitor interacts with the page.

Implement a graceful experience:

- Display a welcome overlay.
    
- Provide a prominent "Meet Me" / "Enable Audio" button.
    
- Start the introduction immediately after the visitor clicks.
    
- Never repeatedly force audio playback.
    
- Provide captions and mute controls.
    

### Speech synchronization

If the 3D model supports facial animation:

- Synchronize mouth movements with speech.
    
- Implement basic phoneme or amplitude-based lip animation.
    
- Ensure speaking animations stop when speech ends.
    

Do not use random mouth movements.

### Biography generation

Read my resume and create a concise, professional spoken introduction.

The introduction should cover:

- My name.
    
- Academic background.
    
- Technical interests.
    
- Core skills.
    
- Major projects.
    
- Research interests.
    
- Professional aspirations.
    

Keep the introduction approximately 30–50 seconds long.

Do not invent qualifications, awards, experience, or achievements.

---

## 5. WEBSITE STRUCTURE

Build the following sections.

### SECTION 01 — HERO

- Interactive 3D avatar.
    
- My name and professional identity.
    
- A compelling professional headline.
    
- Short introduction.
    
- "Explore My Work" CTA.
    
- "Download Resume" CTA.
    
- Social links.
    
- Voice introduction controls.
    

The 3D character should be the visual centerpiece.

### SECTION 02 — ABOUT ME

Create an engaging professional biography using the resume.

Include:

- Academic background.
    
- Technical journey.
    
- Areas of interest.
    
- Personal approach to engineering and innovation.
    
- Long-term aspirations.
    

Use a visually appealing timeline or editorial layout.

### SECTION 03 — TECHNICAL EXPERTISE

Extract my technical skills from the resume.

Organize them into meaningful categories, such as:

- Programming Languages.
    
- AI / Machine Learning.
    
- Robotics and Automation.
    
- Web Development.
    
- Embedded Systems.
    
- Cloud and Infrastructure.
    
- Developer Tools.
    
- Research and Engineering.
    

Use interactive visual elements instead of generic progress bars.

Never invent skill proficiency percentages.

### SECTION 04 — FEATURED PROJECTS

Extract my projects from the resume.

Each project must have:

- Project name.
    
- Description.
    
- Problem statement.
    
- Technical approach.
    
- Technology stack.
    
- Key innovations.
    
- Outcomes and measurable results, if documented.
    
- GitHub link, if available.
    
- Demo link, if available.
    

Create interactive project cards.

When a visitor selects a project, open a detailed project view with smooth transitions.

Prioritize technically significant projects.

### SECTION 05 — RESEARCH & INNOVATION

Showcase my research interests and publications, if documented.

Include:

- Research domains.
    
- Problem statements.
    
- Research projects.
    
- Publications.
    
- Technical experimentation.
    
- Future research directions.
    

Do not fabricate publications or claim unpublished work is published.

### SECTION 06 — EXPERIENCE & EDUCATION

Create a chronological timeline.

Include:

- Educational qualifications.
    
- Institutions.
    
- Relevant experience.
    
- Internships.
    
- Competitions.
    
- Hackathons.
    
- Certifications.
    

Only include verified information from my attachments.

### SECTION 07 — ACHIEVEMENTS

Showcase documented:

- Competition achievements.
    
- Awards.
    
- Certifications.
    
- Technical milestones.
    
- Important recognitions.
    

Use elegant visual presentation.

### SECTION 08 — CONTACT

Create a professional contact section.

Include verified contact information from my resume:

- Email.
    
- GitHub.
    
- LinkedIn.
    
- Other professional profiles.
    

Provide a functional contact form with validation and appropriate backend integration if configured.

Do not expose private information unnecessarily.

---

## 6. ADVANCED INTERACTIVE FEATURES

Implement the following where practical:

1. Cursor-reactive 3D avatar.
    
2. Natural eye tracking.
    
3. Smooth head tracking.
    
4. Voice-based introduction.
    
5. Lip synchronization.
    
6. Interactive project cards.
    
7. Animated section transitions.
    
8. Scroll-based animations.
    
9. Custom cursor effects.
    
10. Responsive navigation.
    
11. Dark/light mode.
    
12. Resume download.
    
13. Back-to-top interaction.
    
14. Loading screen with a personalized welcome.
    

All interactions must have a purpose.

---

## 7. RECOMMENDED TECHNOLOGY STACK

Use the following architecture unless a compelling technical reason requires an alternative.

### Frontend

- Next.js with App Router.
    
- React.
    
- TypeScript.
    
- Tailwind CSS.
    
- Framer Motion.
    

### 3D Engine

- Three.js.
    
- React Three Fiber.
    
- Drei.
    
- GLTF / GLB assets.
    

### Animation

- Framer Motion.
    
- React Spring where appropriate.
    
- Three.js animation system.
    

### Voice

- Web Speech API.
    
- SpeechSynthesisUtterance.
    
- Optional external TTS integration if credentials are provided.
    

### Backend

Only introduce a backend if required for:

- Contact form submissions.
    
- Analytics.
    
- External speech services.
    
- Dynamic portfolio content.
    

Keep the architecture simple and maintainable.

---

## 8. PERFORMANCE REQUIREMENTS

The website must remain smooth and responsive.

Implement:

- Lazy loading of 3D assets.
    
- Optimized GLB models.
    
- Texture compression.
    
- Efficient rendering.
    
- Proper React component lifecycle management.
    
- Reduced motion support.
    
- Responsive image optimization.
    
- Dynamic imports for heavy components.
    
- Mobile-specific 3D quality settings.
    
- Fallback UI when WebGL is unavailable.
    

Target:

- Fast initial page rendering.
    
- Smooth desktop animations.
    
- Stable mobile performance.
    
- No unnecessary re-renders.
    
- No memory leaks.
    
- No console errors.
    

The 3D scene must not block the rest of the website from loading.

---

## 9. RESPONSIVE BEHAVIOR

### Desktop

- Large 3D avatar.
    
- Full cursor tracking.
    
- Split-screen hero layout.
    
- Rich interactive effects.
    

### Tablet

- Adjusted avatar dimensions.
    
- Reduced animation complexity.
    
- Responsive navigation.
    

### Mobile

- Optimized 3D scene.
    
- Touch-friendly controls.
    
- Reduced rendering quality.
    
- No dependency on cursor tracking.
    
- The character can respond to touch position or remain in a natural idle state.
    

Ensure all sections remain accessible.

---

## 10. CONTENT EXTRACTION FROM ATTACHMENTS

Before implementation:

1. Read the entire resume.
    
2. Extract all relevant information.
    
3. Analyze the uploaded photograph.
    
4. Identify the visual characteristics required for the digital twin.
    
5. Create a structured content model.
    
6. Organize projects by technical domain and significance.
    
7. Verify every claim against the resume.
    

Create a centralized content file so that portfolio information can be updated easily.

For example:

`src/data/portfolio.ts`

Keep content separate from UI components.

Do not use placeholder names, fake achievements, fake projects, or fabricated professional experience.

---

## 11. PROJECT ARCHITECTURE

Maintain clean component separation.

Suggested structure:

```
portfolio/
├── public/
│   ├── models/
│   │   └── avatar.glb
│   ├── textures/
│   ├── images/
│   └── resume.pdf
│
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── hero/
│   │   │   ├── Hero.tsx
│   │   │   ├── Avatar3D.tsx
│   │   │   ├── EyeTracking.tsx
│   │   │   ├── HeadTracking.tsx
│   │   │   └── VoiceIntroduction.tsx
│   │   │
│   │   ├── sections/
│   │   │   ├── About.tsx
│   │   │   ├── Skills.tsx
│   │   │   ├── Projects.tsx
│   │   │   ├── Research.tsx
│   │   │   ├── Experience.tsx
│   │   │   ├── Achievements.tsx
│   │   │   └── Contact.tsx
│   │   │
│   │   ├── navigation/
│   │   └── ui/
│   │
│   ├── hooks/
│   │   ├── useCursorTracking.ts
│   │   └── useSpeech.ts
│   │
│   ├── data/
│   │   └── portfolio.ts
│   │
│   └── lib/
│       ├── animations.ts
│       └── utils.ts
│
└── package.json
```

Adapt the structure if necessary.

---

## 12. IMPLEMENTATION WORKFLOW

Work in the following phases.

### Phase 1 — Attachment Analysis

Analyze my resume and photograph. Extract accurate portfolio content and determine the avatar-generation requirements.

### Phase 2 — UI Design

Create the complete visual system and responsive website structure.

### Phase 3 — 3D Avatar

Create or integrate my personalized 3D character. Implement eye tracking, head tracking, blinking, idle movement, and facial expressions.

### Phase 4 — Voice System

Implement the spoken biography, voice controls, captions, and facial synchronization.

### Phase 5 — Portfolio Sections

Build all sections and populate them with verified information from my resume.

### Phase 6 — Interactions

Implement transitions, navigation, project exploration, and responsive interactions.

### Phase 7 — Testing and Optimization

Test:

- Desktop browsers.
    
- Mobile browsers.
    
- Audio permissions.
    
- WebGL compatibility.
    
- Cursor tracking.
    
- Animation performance.
    
- Responsive layouts.
    
- Resume downloads.
    
- All navigation links.
    

### Phase 8 — Final Polish

Remove placeholders, fix all errors, refine visual consistency, and ensure the complete website feels production-ready.

---

## 13. IMPORTANT ENGINEERING RULES

- Do not stop after generating a static landing page.
    
- Do not substitute the 3D character with a static image.
    
- Do not implement fake cursor tracking.
    
- Do not claim lip synchronization when it is not implemented.
    
- Do not fabricate information from my resume.
    
- Do not leave buttons non-functional.
    
- Do not create unnecessary components.
    
- Do not compromise performance for visual effects.
    
- Do not expose API keys in frontend code.
    
- Do not use paid external services without making their requirements clear.
    

If a feature requires a separately generated 3D model, clearly identify that dependency and provide the integration implementation.

---

## 14. FINAL DELIVERABLES

I expect:

1. Complete working portfolio website.
    
2. Personalized 3D avatar integration.
    
3. Functional cursor-following eye and head movements.
    
4. Spoken personal biography.
    
5. Facial animation synchronized with speech, where supported by the model.
    
6. Complete resume-based portfolio sections.
    
7. Responsive desktop and mobile experience.
    
8. Clean, maintainable source code.
    
9. Installation and execution instructions.
    
10. Deployment instructions.
    

**Final objective:**

Build a portfolio that makes visitors feel as though they are interacting with a digital version of me.

When someone opens the website, my 3D avatar should welcome them, look toward their cursor, introduce my background through speech, and remain interactive as they explore my projects, research, skills, and achievements.

Make it visually exceptional, technically sound, and genuinely representative of my professional identity.

Do not merely describe how you would build it. Implement the complete project.