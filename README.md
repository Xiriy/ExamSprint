# ExamSprint

Practice timed multiple-choice and short-answer questions with your own bilingual question bank. Review performance by topic and repeat only the missed questions. Everything runs offline in your browser.

## Start a session

1. Download the repository ZIP, extract it, then open **index.html**. Keep the CSS and JS files together. No account, server, installation or build required.
2. Try the four sample questions. To use your own bank, paste formatted text or import a UTF-8 .txt file up to 500 KB.
3. Select a time limit or Untimed. Shuffle changes the question order. Use the numbered buttons to revisit questions.
4. Submit to see the key. When the timer expires the session ends automatically. Unanswered questions count as missed.
5. Compare each written answer to its key and mark it yourself. Each question is worth one point. After marking, save the results as plain text before retrying missed questions or closing the page. A retry starts a fresh session.

## Question format

Separate blocks with one blank line. Put a topic in square brackets. Each prompt, choice, answer or explanation occupies one line. Use one * for the correct choice, - for distractors, = for the model answer and an optional > for feedback.

~~~text
MCQ [Numbers] Which number is even?
- 3
* 4
> Four is divisible by two.

SAQ [لغة] اكتب جمع كلمة كتاب.
= كتب
~~~

See [example.txt](example.txt) for a complete practice bank. The editor checks for missing keys, duplicate prompts and repeated choices. It does not verify subject matter. Use this for self-study. Answer keys are visible in the editor and downloaded reports. Avoid private data. No session is stored after a reload.

## Development

Run `node --check app.js` and `node --test engine.test.js` from this directory using Node.js 22 or later. No packages are required. The workflow runs on pushes, pull requests and manual dispatch.

The parser, scoring and topic summaries live in engine.js. app.js manages navigation, timing, marking and the download. For changes to the example, update the embedded sample in app.js as well.

[Contributing](CONTRIBUTING.md) · [MIT license](LICENSE)
