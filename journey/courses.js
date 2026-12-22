// The order of the six units and their five exercises gives each course its 30 day IDs.
window.InkbackCourses = (() => {
  const videos = {
    clear: ['4zgoSs73tSo', 34, 'JetPens', 'Make each letter distinct'],
    consistent: ['4zgoSs73tSo', 90, 'JetPens', 'Keep your writing consistent'],
    oval: ['4Aj5Ik5VYmo', 0, 'Carmen Yan Lettering', 'Practise even circles'],
    shape: ['54BKyuPmXRw', 152, 'JetPens', 'Build letter shapes'],
    spacing: ['54BKyuPmXRw', 310, 'JetPens', 'Space letters and words'],
    review: ['54BKyuPmXRw', 359, 'JetPens', 'Review a practice page'],
    light: ['RbiJa7AfYfY', 31, 'Let’sTute', 'Choose a pen that glides'],
    pace: ['3tMuGspXuRQ', 0, 'Perfect Biscuits', 'Write faster for notes and exams'],
    repeat: ['25SQ71zi8wA', 64, 'Let’sTute', 'Practise writing at speed'],
    notes: ['-GpYigs63ow', 0, 'studyquill', 'Take faster lecture notes'],
    exam: ['25SQ71zi8wA', 155, 'Let’sTute', 'Practise with past papers']
  };

  // Each exercise pairs a copy model with a method, its purpose and a specific review cue.
  const neat = [
    ['Find your baseline', 'consistent', [
      ['Keep a first line', 'A small step still moves me forward.', 'Write this sentence once in your usual hand. Date it and keep it for Day 30.', 'An untouched first attempt gives you a fair comparison when you repeat the sentence.', 'Circle the word you can read most easily. Copy its letter size on your second pass.'],
      ['Lighten the downstroke', 'little lines in blue', 'Make six light downstrokes, then write the phrase without squeezing harder.', 'An even touch makes it easier to repeat thin strokes without digging grooves.', 'Turn the sheet over. Can you feel fewer dents on the second line?', 'light'],
      ['Stay on the line', 'we can see the sea', 'Draw a pencil line. Rest each small letter on it, then repeat on plain paper.', 'A shared bottom edge keeps the eye moving horizontally.', 'Lay a ruler under the words. Which letters float above it?'],
      ['Set a small letter height', 'one more moon', 'Draw two guides one small o apart. Fit the bodies of the letters between them.', 'Repeated short letters make changes in height easy to spot.', 'Compare the first o with the last. Adjust just one on the next pass.'],
      ['Pick a consistent slant', 'little tall trees', 'Draw three parallel marks at your natural angle. Write the phrase alongside them.', 'A single direction keeps upright strokes from leaning into each other.', 'Extend two tall stems in pencil. Would the lines stay parallel?']
    ]],
    ['Shape lowercase letters', 'shape', [
      ['Round out an oval', 'o a d   cocoa', 'Draw five small ovals in equal squares. Use the same turn to start a and d.', 'One shared curve gives these letters a similar width.', 'Check for pinched corners where each oval closes.', 'oval'],
      ['Open the small curves', 'ice cream cone', 'Write c, e and o side by side. Keep a visible opening on c and a small loop on e.', 'The openings distinguish three letters with similar outlines.', 'Cover the rest of the word. Can you still tell c from e?', 'clear'],
      ['Count the arches', 'minimum minimum', 'Count the humps in m and n before writing. Leave a small window under every arch.', 'Even gaps separate the upstrokes in a dense word.', 'Read the word one letter at a time. Mark any missing arches.'],
      ['Balance the tall stems', 'behind the little hill', 'Put a second guide above the short letters. Let b, h and l reach it.', 'Two distinct heights give words a recognisable outline.', 'Compare the tops of both letters in ll.'],
      ['Leave space for tails', 'enjoy a sunny day', 'Mark a lower guide. Drop j and y to it, keeping their bodies on the writing line.', 'A limit on tail length keeps the next line clear.', 'Write a second row below. Does any tail touch it?']
    ]],
    ['Separate lookalikes', 'clear', [
      ['Separate r and n', 'a corner near home', 'Write rn beside m. Keep the shoulder of r short and leave space before n.', 'A small break helps the reader see two letters where one might appear.', 'Cover the model and read corner. Does rn look like m?'],
      ['Distinguish a from u', 'a warm autumn', 'Close the bowl of a before its final downstroke. Leave the top of u open.', 'The closed bowl is a quick clue to the vowel.', 'Point to each a without reading the word.'],
      ['Place dots and crosses', 'it is still quiet', 'Finish one word, then put the dots directly above i and cross each t.', 'A misplaced dot can look like part of a neighbouring letter.', 'Check that each i has one dot and each t has a visible cross.'],
      ['Size capital letters', 'Mira met Ravi in May.', 'Draw a cap line. Start each name there and return to small letters straight away.', 'The height change helps names stand out inside a sentence.', 'Compare the two capital Ms against the lowercase m.', 'consistent'],
      ['Make digits distinct', 'Room 17 at 10.40', 'Write 1, 7, 4 and 0 separately. Then copy the room and time onto a small slip.', 'Practising digits in context reveals which ones could change a detail.', 'Hide the model. Read the room and time back digit by digit.']
    ]],
    ['Space words and joins', 'spacing', [
      ['Set the gap inside a word', 'summer morning', 'Write summer slowly. Keep a little white space between adjacent strokes.', 'Small regular spaces hold letters together as a word.', 'Look for a gap that splits summer in two.'],
      ['Give each word a boundary', 'a cup of warm tea', 'Use the width of a small o between words, then try again without the guide.', 'Word spaces need to be easier to spot than gaps inside words.', 'Squint at your line. Can you see five groups?'],
      ['Choose where to lift', 'in it on to', 'Try each pair with a soft link and with a lift. Choose the clearer version for your style.', 'Some connections close the opening of the next letter.', 'Look at each pair on its own. Keep both letters visible.', 'shape'],
      ['Keep long words together', 'paper and postcards', 'Write the phrase twice. Use the same word gap before and after and.', 'Long and short words can throw off the rhythm of your spaces.', 'Compare the two spaces around and.'],
      ['Protect the right margin', 'The train leaves at six.', 'Mark a right margin. If the last word will not fit, carry it to the next line.', 'A stopping point removes the temptation to shrink the last few letters.', 'Compare the size of the first and last words.']
    ]],
    ['Write across a page', 'consistent', [
      ['Line up the left edge', 'At dawn the market opens.', 'Copy this line three times. Start each row at the same pencil mark.', 'A steady left edge makes it easier to find the next line.', 'Place a straightedge beside the three capital As.'],
      ['Set the line spacing', 'Flying high above the garden', 'Repeat the phrase on three lines. Leave space between tails and the next row of stems.', 'White space helps the eye follow a single row.', 'Look between the rows for any touching strokes.', 'spacing'],
      ['Place punctuation', 'Wait, did you hear that?', 'Keep the comma close to the word before it. Leave one word space after it.', 'The position of a mark shows which word it belongs to.', 'Read aloud. Can you see the pause after Wait?'],
      ['Keep size through a sentence', 'We took the long way home.', 'Write two copies. Check the middle letters before finishing the second one.', 'Checking midway catches size drift before the end of a line.', 'Compare the o shapes in took, long and home.'],
      ['Edit a short paragraph', 'It grew dark. We lit the lamps.', 'Add two sentences about the scene. Mark one cramped spot and rewrite only that line.', 'Targeted rewriting keeps the next attempt focused on a visible change.', 'Read both versions from arm’s length. Which is clearer?', 'review']
    ]],
    ['Use your everyday hand', 'review', [
      ['Make a readable list', 'Milk, bread and two apples', 'Turn the phrase into a shopping list. Align each item and keep quantities beside it.', 'A list tests whether the reader can find one detail quickly.', 'Find the quantity without reading from the top.'],
      ['Address an envelope', 'Asha Roy, 18 Park Lane', 'Write the name and street on separate lines. Keep the house number distinct.', 'Names and numbers give the reader fewer clues than ordinary sentences.', 'Cover the model and copy the address back from your version.', 'clear'],
      ['Write a thank-you', 'Thank you for the lovely book.', 'Add a sentence in your own words. Carry the spacing of the model into it.', 'Writing your own thought tests whether a habit survives without a model.', 'Compare the spaces in the copied and original sentences.', 'spacing'],
      ['Repair a tricky word', 'A little more practice', 'Pick one word from this week you had to reread. Isolate the tricky pair, then put it back.', 'A short drill lets you fix the exact movement that made the word unclear.', 'Write the whole word from memory. Check the tricky pair again.'],
      ['Return to your first page', 'A small step still moves me forward.', 'Write the Day 1 sentence before looking at the original. Put the pages side by side.', 'Using the same words keeps the letter shapes and spacing demands comparable.', 'Compare height, gaps and the baseline. Name one change you want to keep.']
    ]]
  ];

  const fast = [
    ['Find a readable pace', 'pace', [
      ['Measure your starting pace', 'We took the early train to the city and walked home in the rain.', 'Copy this sentence on repeat for one minute at your usual pace. Keep the page for Day 30.', 'A fixed passage lets you compare two attempts without changing the difficulty.', 'Cover the model. Count only complete words you can read correctly.'],
      ['Try a lighter touch', 'The pen moves across the page.', 'Write once normally, then try less pressure or a smoother pen. Use the easier option for a minute.', 'Less drag can make the next stroke easier to start.', 'Check that the lighter line stays visible all the way across.', 'light'],
      ['Find the pause', 'This is the start of the story.', 'Write the line slowly once. Mark where your pen waits, then practise that transition five times.', 'Removing one repeated hesitation can save time across a whole sentence.', 'Which pause disappeared in the next round?'],
      ['Simplify a letter', 'Today we meet at the station.', 'Try a plain T and a short cross on t. Drop decorative strokes from your usual version.', 'Shorter movements can save time when a letter appears often.', 'Can you pick out every t without guessing?', 'clear'],
      ['Set a steady beat', 'Take a step and take a breath.', 'Tap out four easy beats. Write one short word on each beat, allowing longer words more time.', 'A steady pace can reduce the stop and sprint pattern at the end of a line.', 'Read the final three words. Slow the beat if they blur.']
    ]],
    ['Build automatic movements', 'repeat', [
      ['Repeat common pairs', 'in the thin morning mist', 'Write in and th five times each, then copy the full phrase smoothly.', 'Familiar pairs take fewer separate decisions during a sentence.', 'Look for a lost letter where th meets the next vowel.'],
      ['Keep endings intact', 'walking talking looking thinking', 'Practise ing as one movement pattern. Add a different beginning each time.', 'Reusing a familiar ending gives you a point to settle back into rhythm.', 'Check every ending for all three letters.'],
      ['Choose useful joins', 'on our way to town', 'Try on, ou and to with a join and with a lift. Use the easier readable version in the line.', 'A well placed lift can be faster than forcing a difficult join.', 'Is the o still closed when you move straight into n?', 'pace'],
      ['Finish one word at a time', 'It is time to visit.', 'Test two versions. Dot each i immediately, then try adding dots at the end of each word.', 'Grouping finishing strokes may reduce interruptions, but missed marks cost clarity.', 'Count missing dots and crosses before choosing a method.'],
      ['Write frequent words from memory', 'and the next thing was this', 'Look at the phrase, hide it and write the first three words. Repeat with the last three.', 'Recalling common words as groups can reduce trips back to the model.', 'Compare word order and spelling with the original.']
    ]],
    ['Look ahead as you copy', 'pace', [
      ['Read two words ahead', 'Blue skies bring warm days.', 'Read two words, look down and write both. Move your eyes back only for the next pair.', 'Fewer changes of focus leave more of the minute for writing.', 'Did you miss a short word between pairs?'],
      ['Copy a phrase at once', 'After lunch we walked to the lake.', 'Split after lunch and walked. Read and write one group at a time.', 'A meaningful group is easier to hold in mind while your hand catches up.', 'Cover the model and check that the sentence still makes sense.'],
      ['Keep your place', 'We read the page and turned the page.', 'Place a slip below the model. Slide it across after each group of words.', 'A marker makes it easier to resume after repeated words.', 'Check that both instances of page are there.'],
      ['Prepare a line break', 'The library opens early on Monday.', 'Use a narrow column. Decide which words fit on each line before you start.', 'Planning a turn reduces hesitation at the right margin.', 'Compare the last word on each line for crowding.', 'spacing'],
      ['Try a longer chunk', 'On the way home we stopped for tea.', 'Copy in pairs for one minute. Try groups of four for another minute.', 'Two matched rounds help you find how much text you can remember accurately.', 'Keep the chunk size that gave more correct words.', 'repeat']
    ]],
    ['Add speed in short bursts', 'repeat', [
      ['Alternate two speeds', 'The path bends beside the water.', 'Alternate one line at normal speed with one slightly quicker line.', 'Returning to your usual pace gives you a clear reference for legibility.', 'Mark the first letter that changes shape in the quick line.'],
      ['Aim for one more word', 'I can write a little more today.', 'Do one timed copy. Repeat with a target of one more readable word.', 'A small target lets you test the limit without rushing every stroke.', 'Count only complete words. Did the extra word cost another one?'],
      ['Avoid the correction loop', 'We saw a small boat at the dock.', 'Cross out a slip once and keep going. Fix the word after the round.', 'Separating writing and editing keeps one slip from breaking the whole phrase.', 'Exclude crossed out words when you count.'],
      ['Protect word gaps at speed', 'We ran up to the old red gate.', 'Leave one small gap after every word, including a and to. Speed up on the letters instead.', 'Merged words take longer to decode when you reread your notes.', 'Check the gaps on either side of to.', 'spacing'],
      ['Hold a pace twice', 'The morning light fell across the desk.', 'Try two one-minute rounds with a short pause. Aim for the same pace both times.', 'A repeatable pace is a more useful target for longer tasks than a single sprint.', 'Compare the last line of each round. Record the lower readable count.']
    ]],
    ['Take useful notes', 'notes', [
      ['Remove filler words', 'The next meeting is on Friday at noon.', 'Copy once in full. Make a second version using just the event, day and time.', 'Selecting key facts reduces how much you need to write during a talk.', 'Can you reconstruct all three facts from the short version?'],
      ['Use a small symbol key', 'More rain leads to higher water levels.', 'Try an arrow for leads to. Pick two other symbols and write a key in the margin.', 'A familiar symbol can replace a repeated phrase in private notes.', 'Read the short version without the key. Keep only obvious symbols.'],
      ['Shorten repeated terms', 'The temperature rose as the temperature outside fell.', 'Choose a short form for temperature. Use it consistently in the second copy.', 'A repeated long term offers more time savings than a one-off word.', 'Restore the full sentence. Is the abbreviation unambiguous?'],
      ['Capture dates and numbers', 'Room 14 opens at 9 on May 7.', 'Write the room, time and date as three short labelled entries. Cover the source.', 'A predictable layout lets you capture a new detail without planning a sentence.', 'Read each digit back. Correct any 1 or 7 that looks ambiguous.'],
      ['Turn speech into notes', 'Bring a notebook and two pens to class on Tuesday.', 'Read this aloud, look away and capture the instruction in one line. Expand it from your note.', 'Rebuilding a message tests whether shorter notes still carry its meaning.', 'Check the supplies, quantity and day separately.']
    ]],
    ['Write under real deadlines', 'exam', [
      ['Outline a short answer', 'Explain why plants need light.', 'Jot down two key points, then write a two-sentence answer in a minute.', 'Planning separates deciding what to say from moving the pen.', 'Can you find both points in the answer?'],
      ['Keep technical terms clear', 'Water changes from liquid to vapour.', 'Practise the longest word twice. Write a short explanation using it in full.', 'A brief rehearsal can reduce mid-word stops on unfamiliar terms.', 'Check every letter in the term before counting it.', 'repeat'],
      ['Practise under a time limit', 'Describe a place you know well.', 'Use a past question or this prompt. Write for two one-minute rounds, continuing the same answer.', 'A real prompt adds planning demands that copying alone leaves out.', 'Underline the last clear sentence. Check whether your size changed.'],
      ['Leave time to review', 'What makes a good teammate?', 'Write a response. When the timer shows ten seconds left, stop and check the key words.', 'A short review window lets you repair a word that might change your meaning.', 'Which correction made the biggest difference?'],
      ['Repeat the first minute', 'We took the early train to the city and walked home in the rain.', 'Repeat the exact Day 1 copy for one minute with the same pen and paper if possible.', 'The same passage and time limit make the two readable word counts easier to compare.', 'Compare the counts and final lines. Keep the fastest pace you can still read.', 'pace']
    ]]
  ];

  function build(name, modules) {
    const themes = modules.map(([title, video, sessions], index) => ({
      id: index + 1, name: title, video, sessions
    }));
    const lessons = themes.flatMap(theme => theme.sessions.map(([title, en, focus, overview, cue, clip], i) => ({
      id: (theme.id - 1) * 5 + i + 1, themeId: theme.id, themeName: theme.name,
      title, en, focus, overview, cue, video: videos[clip || theme.video]
    })));
    return { name, themes, lessons };
  }
  return { neater: build('Neat handwriting', neat), faster: build('Faster handwriting', fast) };
})();
