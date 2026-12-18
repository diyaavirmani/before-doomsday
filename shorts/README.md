# Before Doomsday • English animated recap

The ten chapters cover forty scenes. Each one introduces a question, shows the relevant action and connects the consequence to the next part of the story. The optional Play along mode stops once in each chapter before a reveal. The shorter route plays chapters four and five only.

## Editing a scene

Each UTF-8 file in `scripts/` contains four sections. Start each section with `@source|title|takeaway`. Write one `shot|short title|English narration` line per beat. Match the scene titles to the reading guide. Numbered shots come from `shots.js`. Named actions use `actors.js` and `actions.js`. The camera in `chapters.js` takes its time from the English track. The player draws only the current chapter and redraws from the new timestamp after a seek.

The scene list, captions and audio cues share the same script. The question prompts, prediction checkpoints and their answers live in `dist/cinema/player.js`. Update them when editing the order of the beats. Reading routes and links live in `dist/cinema/watchlist.js`.

## Research choices

- [Disney’s 15-title countdown](https://www.disneyplus.com/explore/articles/countdown-to-avengers-doomsday) sets the scope for the returning teams. We group appearances by cause and consequence, adding earlier events when a motivation would otherwise be missing.
- [Joe Russo’s recommendations](https://www.gamesradar.com/entertainment/marvel-movies/what-to-watch-before-avengers-doomsday/) inform the two-chapter route. We include both seasons of Loki.
- We separate the [official premise](https://d23.com/what-to-know-before-avengers-doomsday-premieres/) from the [Encore release](https://thewaltdisneycompany.com/news/russo-brothers-avengers-endgame-doomsday/), other added footage and theories. The comic scenario at the end is a thought experiment.
- Each chapter’s source drawer explains the selection. Optional books and animated series are listed in Chapters. No movie or reference video is included in the animated player.

## Build

The published directory is `dist/`. Its English AAC tracks, shot code and captions are ready to run. A normal site preview only needs a static HTTP server with byte ranges and audio/mp4 for M4A files. Open the site over localhost or HTTPS for offline caching.

To rebuild the narration, use Python with NumPy and piper-tts 1.3.0, FFmpeg and the [en_US-ryan-high voice](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ryan/high). Place its .onnx.json configuration beside the model. Set PIPER_MODEL to the model path. Set FFMPEG to the binary if needed. The work directory caches one WAV per phrase. Pass a list of chapter numbers after the directory to rebuild selected tracks.

```sh
work=$(mktemp -d)
python3 shorts/narrate.py "$PIPER_MODEL" "$work"
node shorts/episodes.cjs
node check.cjs
```

Run the last two commands after an art edit. Bump the version in dist/sw.js after changing the built site. With Playwright and Chrome installed, test a server already serving dist and export an optional standalone MP4.

```sh
SITE=http://127.0.0.1:8000 node shorts/playback.cjs
SITE=http://127.0.0.1:8000 node shorts/intro.cjs
SITE=http://127.0.0.1:8000 node shorts/glossary.cjs
node shorts/films.cjs "$work" 5
```

The export uses the same camera at 24 frames per second with burned-in English captions. Predictions, scene jumps and playback preferences remain interactive on the website.

## Playback performance

On the first overview visit in a tab, the page tries to play a muted, skippable excerpt from the [official YouTube video](https://www.youtube.com/watch?v=X1aFkAkFASk&t=94s) from 1:34 to 1:43. The poster stays visible until playback starts. Reduced motion, Data Saver and offline visits skip autoplay. The intro test simulates player events, so check playback on YouTube separately.

With reduced motion enabled, the chapter player draws one still per narrated beat.

Use `node shorts/covers.cjs` to rebuild the small chapter previews after artwork changes. Leave the original reading stills in place. Rebuild `dist/cinema/stage.js` with `node shorts/episodes.cjs` after changing drawing code.

The live player's frame scheduler draws at up to 30 frames per second and suspends drawing during buffering or pauses. Sound controls the story position. Each frame samples the latest time directly so a slow frame or a seek never leaves a queue of old frames to draw. The small player sizes its backing canvas to the available space and the standalone export retains its own frame rate.
