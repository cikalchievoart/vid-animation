# vid-animation

Agent skills for video animation, motion graphics, Remotion, HyperFrames, and anti-slop quality checks, stored under [`.agents/skills/`](./.agents/skills) with lockfile tracking in [`skills-lock.json`](./skills-lock.json).

Total: **90 skills** (87 tracked in `skills-lock.json`, 3 copied manually).

## Restore or Update

```bash
# Restore locked skills
npx -y skills@latest install

# Update locked skills
npx -y skills@latest update
```

## Installed Skills

### `miqdadbadjuber/anti-slop` (7)
- `antislop`
- `antislop-code`
- `antislop-copywriting`
- `antislop-human`
- `antislop-layoutmobile`
- `antislop-pixel`
- `antislop-ui`

### `remotion-dev/skills` (14)
- `remotion-best-practices`
- `remotion-captions`
- `remotion-create`
- `remotion-docs`
- `remotion-elements`
- `remotion-interactivity`
- `remotion-license`
- `remotion-maps`
- `remotion-markup`
- `remotion-multimedia`
- `remotion-render`
- `remotion-saas`
- `remotion-studio`
- `remotion-upgrade`

### `iart-ai/motion-skills` (10)
- `animated-infographic`
- `animation-principles`
- `chart-animation`
- `explainer-video`
- `javascript-animation`
- `lower-thirds`
- `motion-art-direction`
- `remotion-video`
- `repo-launch-video`
- `talking-head-b-roll`

### `iart-ai/motion-design-skills` (6)
- `after-effects`
- `beat-sync-editing`
- `color-motion`
- `logo-animation`
- `motion-background`
- `shot-composition`

*(Skipped `animation-principles`, `motion-art-direction`, and `remotion-video` because identical files are already installed from `iart-ai/motion-skills`.)*

### `heygen-com/hyperframes` (10)
- `agent-wrapped`
- `figma`
- `hyperframes`
- `hyperframes-cli`
- `hyperframes-registry`
- `media-use`
- `remotion-to-hyperframes`
- `reverse-any-video`
- `slideshow`
- `style-sampling`

*(Excluded `hyperframes-docs`, which pulled in 129 MB of docs website assets from `docs/skill.md` without a `SKILL.md`.)*

### `iamaanahmad/agents-video-editing-skills` (26)
- `audio-mixing`
- `audiocraft-audio-generation`
- `blender-video-production`
- `captions-subtitles`
- `comfyui-ai-video`
- `demucs-stem-separation`
- `desktop-video-editing`
- `ffmpeg-essentials`
- `hyperframes-html-video`
- `manim-technical-animation`
- `motion-canvas-video`
- `motion-design-craft`
- `moviepy-python-video`
- `platform-export`
- `rembg-background-cutouts`
- `remotion-programmatic-video`
- `screen-recording-demos`
- `threejs-video-scenes`
- `thumbnails`
- `tonejs-programmatic-audio`
- `vertical-shorts`
- `video-editing-router`
- `video-footage-sourcing`
- `video-planning`
- `video-qa`
- `voiceover-tts`

### `ferndesk/no-slop-motion` (1, copied manually)
- `no-slop-motion`

*(Copied directly into `.agents/skills/no-slop-motion` and not added to `skills-lock.json` because upstream `SKILL.md` had an unquoted colon in its YAML `description` field that caused `npx skills add` to skip it. The `description` value has been quoted here so YAML parsers load it cleanly.)*

### `artemnovitckii/claude-animation-skills` (16 + shared `kit/`)
- `anthropic` *(copied manually)*
- `breakdown`
- `dan-koe`
- `graph`
- `kurzgesagt`
- `low-poly` *(copied manually)*
- `map-route`
- `minecraft`
- `minimalistic-graphics`
- `ps2`
- `roblox`
- `sims`
- `stick-figure`
- `vox`
- `zach-3d-films`
- `zach-d-films`

*(Shared runtime helpers, fonts, and setup scripts are stored in [`.agents/kit/`](./.agents/kit), matching the relative `../../kit` path expected by these skills. `anthropic` and `low-poly` were copied manually and not added to `skills-lock.json` because upstream `SKILL.md` had unquoted colons in their YAML `description` fields; both have been quoted here so YAML parsers load them cleanly.)*
