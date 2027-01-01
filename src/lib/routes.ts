/**
 * Learning routes for the pilot. Chosen because the lessons are mostly text and the work is done in tools a screen
 * reader can use. Lesson links come from the makers' own sites. Never add a link nobody has opened.
 * `triedBy` stays empty until a person who uses a screen reader has followed the whole route.
 */
export type Step = { id: string; title: string; minutes: number; lesson: { title: string; from: string; url: string }; task: string; send: string; ask: string; options: string[]; answer: number; because: string };
export type Route = { id: string; name: string; gives: string; work: string; practise: { name: string; url: string }; access: string; triedBy: string | null; skills: string[]; steps: Step[] };

type Row = [id: string, title: string, minutes: number, lesson: string, url: string, task: string, send: string, ask: string, options: string[], answer: number, because: string];
const steps = (from: string, rows: Row[]): Step[] => rows.map(([id, title, minutes, lesson, url, task, send, ask, options, answer, because]) => ({ id, title, minutes, lesson: { title: lesson, from, url }, task, send, ask, options, answer, because }));

const help = (site: string, id: string) => `https://support.google.com/${site}/answer/${id}?hl=en`;
const writing = (p: string) => `https://developers.google.com/tech-writing/one/${p}`;
const mdn = (p: string) => `https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/${p}`;
const py = (p: string) => `https://www.py4e.com/lessons/${p}`;

export const routes: Route[] = [
  {
    id: "office", name: "Online office skills", gives: "Run someone's email, calendar, documents and forms.", work: "Virtual assistant, office assistant, admin officer",
    practise: { name: "Google Docs", url: "https://docs.google.com" },
    access: "Written lessons. Google gives screen reader steps for Docs, for use with Chrome on a computer.", triedBy: null,
    skills: ["Online office skills", "Email and calendar", "Typing and documents"],
    steps: steps("Google Help", [
      ["letter", "Write and share a document", 45, "How to use Google Docs", help("docs", "7068618"), "Write a half-page letter asking a lecturer or manager for a meeting. Share it with one person so they can comment.", "Say who the letter is for and what you let the other person do: view, comment or edit.", "You want feedback but no changes to your words. Which access do you give?", ["Editor", "Commenter", "Owner"], 1, "A commenter can leave notes but can't change your text."],
      ["inbox", "Sort an inbox", 45, "Create and manage labels in Gmail", help("mail", "118708"), "Make three labels you would use for a busy manager, such as Urgent, Waiting and Receipts. Label five emails.", "Name your labels and say what goes in each one.", "What does putting a label on an email do?", ["Deletes it from the inbox", "Forwards it to your boss", "Groups it so you can find it again"], 2, "Labels group messages. One email can have several."],
      ["meeting", "Put a meeting in a calendar", 35, "Create an event in Google Calendar", help("calendar", "72143"), "Add a one-hour meeting for next week with a place, a short agenda and a reminder.", "Write the agenda you put in, and say when the reminder will come.", "Which detail helps most when people join online?", ["The meeting link in the event", "A long title", "A bright colour"], 0, "People open the event to join, so the link should be there."],
      ["repeat", "Plan something that repeats", 30, "Create a recurring event", help("calendar", "37115"), "Set up a weekly check-in that stops after six weeks.", "Say how you made it stop, and one time a repeating event would be the wrong choice.", "One week's meeting moves by a day. What should you change?", ["The whole series", "Only that one event", "Delete it and start again"], 1, "Changing one event leaves the other weeks as they were."],
      ["form", "Collect answers with a form", 60, "How to use Google Forms", help("docs", "6281888"), "Make a form with four questions for people joining an event. Ask what would help them take part.", "List your four questions and say which ones people must answer.", "Which question respects people most?", ["What is your disability?", "Why can't you attend normally?", "Is there anything that would help you take part?"], 2, "Ask about what helps. You don't need someone's medical details to plan well."],
      ["week", "Run a client's week", 120, "Invite people to your Google Calendar event", help("calendar", "37161"), "Invent a small business owner. Plan their week: five calendar events with invitations, one document and one form.", "Describe the client, what you set up for them and how it saves them time.", "Two meetings clash. What does a good assistant do first?", ["Cancel one quietly", "Tell the client, with a suggested new time", "Leave it for them to notice"], 1, "Bring the problem together with a way to solve it."],
    ]),
  },
  {
    id: "writing", name: "Clear writing", gives: "Write so that people understand the first time.", work: "Content writer, communications assistant, editor",
    practise: { name: "Google Docs", url: "https://docs.google.com" },
    access: "Short written lessons with headings. No video needed.", triedBy: null,
    skills: ["Writing", "Editing and proofreading"],
    steps: steps("Google Technical Writing", [
      ["words", "Pick words people know", 35, "Words", writing("words"), "Take a paragraph from a school notice. Replace every hard word with one a 12-year-old would know.", "Send the paragraph before and after.", "Your reader may not know the term PWD. What do you do?", ["Write it in full the first time", "Put it in bold", "Leave it, they can search"], 0, "Write it in full once, then the short form is fine."],
      ["who", "Say who does what", 40, "Active voice", writing("active-voice"), "Find five sentences that hide who acted, such as 'mistakes were made'. Rewrite them.", "Send your best two rewrites.", "Which sentence says who acted?", ["The form was lost.", "The form has been misplaced.", "The office lost the form."], 2, "It names the office, so the reader knows who to ask."],
      ["short", "Cut long sentences", 45, "Short sentences", writing("short-sentences"), "Write 150 words about your area. Then cut it to 100 without losing a fact.", "Send the 100-word version.", "A sentence has three ideas in it. What should you do?", ["Add more commas", "Split it, one idea each", "Put it in capitals"], 1, "One idea per sentence is easier to read and to hear."],
      ["order", "Build paragraphs that lead", 35, "Paragraphs", writing("paragraphs"), "Write three paragraphs on something you know well. Put the main point first in each.", "Send the first sentence of each paragraph.", "Someone reads only your first sentences. What should they get?", ["The main points", "A greeting", "A surprise at the end"], 0, "Many people, with or without a screen reader, skim first lines."],
      ["reader", "Write for one reader", 40, "Audience", writing("audience"), "Explain how to buy data on a phone, once for a grandparent and once for a classmate.", "Say two things you changed between the versions, and why.", "What should you find out before you write?", ["How long others' articles are", "Which font is popular", "What the reader already knows"], 2, "What they know decides what you explain and what you skip."],
      ["article", "Finish one full article", 150, "Documents", writing("documents"), "Write a 500-word article that would help a real local business. Use headings. Ask someone to read it, then improve it.", "Paste the opening and headings, and say what you changed after feedback. You can add a link.", "Why use real headings and not just bold text?", ["They use less ink", "People can jump between sections", "They look modern"], 1, "Screen reader users and busy readers both move by headings."],
    ]),
  },
  {
    id: "sheets", name: "Spreadsheets", gives: "Keep records and let the sheet do the maths.", work: "Data entry clerk, bookkeeper's assistant, project assistant",
    practise: { name: "Google Sheets", url: "https://sheets.google.com" },
    access: "Written lessons. Google gives screen reader steps for Sheets, for use with Chrome on a computer.", triedBy: null,
    skills: ["Spreadsheets", "Keeping records"],
    steps: steps("Google Help", [
      ["start", "Make a sheet people can follow", 40, "Get started with Google Sheets", "https://support.google.com/docs/topic/9055343?hl=en", "List ten things you spent money on, with columns for date, item, type and amount.", "Say what each column holds and what your first row says.", "What belongs in the first row?", ["Your name", "The name of each column", "The biggest number"], 1, "Column names tell people, and screen readers, what each number means."],
      ["formula", "Write a formula", 40, "Add formulas & functions", help("docs", "46977"), "Add a column that works out price times quantity for each item.", "Paste one of your formulas and say what it does.", "What does every formula start with?", ["An equals sign", "A full stop", "The word FORMULA"], 0, "The equals sign tells the sheet to work something out."],
      ["total", "Add it all up", 30, "See the sum & average", help("docs", "66032"), "Show the total and the average of your spending under the list.", "Send both numbers and what the average tells you.", "You add a new row. What is the best way to keep the total right?", ["Work it out by hand", "Type the new total", "Use SUM over the whole column"], 2, "A formula updates itself when the numbers change."],
      ["decide", "Let the sheet decide", 45, "IF function", help("docs", "3093364"), "Add a column that says High when an item costs more than a limit you choose, and OK when it doesn't.", "Paste your IF formula and explain its three parts.", "In =IF(D2>5000,\"High\",\"OK\"), what shows when D2 is 3000?", ["High", "OK", "3000"], 1, "3000 is not more than 5000, so the last part shows."],
      ["count", "Count what matters", 40, "COUNTIF", help("docs", "3093480"), "Count how many items are of each type, such as food or transport.", "Send your counts and one formula you used.", "Which question can COUNTIF answer?", ["How many were transport?", "What colour is the cell?", "Who made the sheet?"], 0, "It counts the cells that match what you ask for."],
      ["tracker", "Build a tracker for someone", 120, "Google Sheets function list", "https://support.google.com/docs/table/25273?hl=en", "Build a sales or attendance tracker for a real person or group. Include totals and one IF column.", "Say who it is for, what it answers and what they said about it. You can add a view-only link.", "Before you share it, what should you check?", ["That it has five colours", "That it is very long", "That it has no private details it doesn't need"], 2, "Keep people's phone numbers and other details out unless they are needed."],
    ]),
  },
  {
    id: "web", name: "Web pages", gives: "Build pages that work for everyone, starting from nothing.", work: "Junior web developer, website tester, content uploader",
    practise: { name: "MDN Playground", url: "https://developer.mozilla.org/en-US/play" },
    access: "Written lessons with code examples. Best on a computer. You can type the code in any plain text editor.", triedBy: null,
    skills: ["Building websites and code", "Web pages (HTML)", "Accessible web design"],
    steps: steps("MDN Web Docs", [
      ["tags", "Write your first tags", 90, "Basic HTML syntax", mdn("Basic_HTML_syntax"), "Write a page with your name and one paragraph about yourself.", "Paste your code.", "What does </p> do?", ["Starts a paragraph", "Ends a paragraph", "Adds a picture"], 1, "The slash marks the end of the paragraph."],
      ["headings", "Give the page a shape", 75, "Headings and paragraphs", mdn("Headings_and_paragraphs"), "Add one main heading and three smaller ones to a page about a place you know.", "List your headings in order, with their levels.", "How many main headings (h1) should most pages have?", ["One", "One per paragraph", "None"], 0, "One h1 names the page. The rest sit under it."],
      ["links", "Write links that make sense", 75, "Creating links", mdn("Creating_links"), "Link to three useful sites. Make each link clear when it is read on its own.", "Send your three link texts.", "A screen reader lists every link on the page. Which one helps?", ["Click here", "Read more", "Bus times from Yaba to Akoka"], 2, "It makes sense without the words around it."],
      ["images", "Describe pictures", 75, "HTML images", mdn("HTML_images"), "Add two images. Write alt text that says what matters about each one.", "Send both alt texts and what the pictures show.", "An image is only decoration. What should its alt text be?", ["Empty, written alt=\"\"", "The file name", "The word picture"], 0, "Empty alt text tells a screen reader to skip it."],
      ["forms", "Build a form anyone can fill", 90, "Forms and buttons in HTML", mdn("HTML_forms"), "Make a contact form with a name, an email and a message. Give each box a label. Use it with only the keyboard.", "Paste your code and say what happened when you used only the keyboard.", "Why does each box need a label?", ["To fill the space", "So people hear and see what to type", "Browsers refuse to work without one"], 1, "Without a label, a screen reader may just say 'edit text'."],
      ["site", "Make a page for someone real", 240, "Structuring documents", mdn("Structuring_documents"), "Build one page for a real business, church, club or friend, with headings, links, images and a form.", "Say who it is for and paste your code or add a link.", "What is the best quick check before you hand it over?", ["Count the lines", "Add more colours", "Use it with the keyboard and zoomed to 200%"], 2, "Both catch problems that stop real people."],
    ]),
  },
  {
    id: "python", name: "Python programming", gives: "Tell a computer what to do, one clear line at a time.", work: "Junior developer, data assistant, automation freelancer",
    practise: { name: "Python in your browser", url: "https://www.python.org/shell/" },
    access: "The course uses videos and a free written book. Best on a computer. Installing Python may work better with a screen reader than the browser version.", triedBy: null,
    skills: ["Building websites and code", "Python programming"],
    steps: steps("Python for Everybody", [
      ["why", "Think in steps", 60, "Why Program?", py("intro"), "Write the steps for making tea so exactly that a robot could follow them. Then print one line in Python.", "Send your steps and the line of Python.", "What does a computer do with your program?", ["Guesses what you meant", "Follows it exactly, in order", "Improves it"], 1, "It does what you wrote, even when you meant something else."],
      ["values", "Remember things", 90, "Variables, expressions and statements", py("memory"), "Write a program that asks for a price and a quantity, then prints the total.", "Paste your program and what it printed.", "After x = 5 and then x = 8, what is x?", ["8", "5", "13"], 0, "The new value replaces the old one."],
      ["choices", "Make choices", 90, "Conditional Execution", py("logic"), "Write a program that says whether an exam score is a pass or a fail.", "Paste your program and three scores you tried.", "Which part runs when the if test is false?", ["Nothing ever does", "The first line", "The else part"], 2, "Else holds what to do when the test fails."],
      ["functions", "Name a job once", 90, "Functions", py("functions"), "Turn your pass-or-fail program into a function and use it for five students.", "Paste the function and one line that uses it.", "Why write a function?", ["It hides mistakes", "So you can use the same steps again", "Python needs one per file"], 1, "Write the steps once, then call them by name."],
      ["loops", "Repeat without copying", 100, "Loops and Iterations", py("loops"), "Print the total and the highest of a list of ten numbers, using a loop.", "Paste your loop and its result.", "What does a loop save you from?", ["Writing the same lines many times", "Saving the file", "Using numbers"], 0, "The loop repeats the lines for you."],
      ["project", "Solve a real problem", 300, "Dictionaries", py("dictionary"), "Write a small program someone you know would use, such as a debt list, a quiz or a fare calculator.", "Say who it helps and paste the main part. You can add a link.", "Your program breaks when someone types a word instead of a number. What now?", ["Tell them off", "Ignore it", "Check the input and explain what to type"], 2, "Good programs expect mistakes and help people fix them."],
    ]),
  },
];

export const findRoute = (id: string) => routes.find((r) => r.id === id) ?? null;
export const minutesChoices = [30, 60, 120] as const;
export const routeDays = (r: Route, perDay: number) => Math.ceil(r.steps.reduce((n, s) => n + s.minutes, 0) / perDay);
export const minutesText = (m: number) => (m < 90 ? `${m} minutes` : `${(m / 60).toFixed(1).replace(".0", "")} hours`);
export const nextStep = (r: Route, done: Set<string>) => r.steps.find((s) => !done.has(s.id)) ?? null;
