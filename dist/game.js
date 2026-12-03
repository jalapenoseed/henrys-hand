(() => { "use strict";
const spot = (id, label, role, x, y, prop)=>({
        id,
        label,
        role,
        x,
        y,
        prop
    });
const chapters = [
    {
        part: 'PROLOGUE',
        year: '1603',
        title: 'The move south',
        place: 'Scotland · The royal household',
        scene: 'nursery',
        age: 9,
        goal: 'Pack for England',
        intro: 'The king has gone south. Someone has filled your trunk with collars and buckles. Elizabeth says she can carry one more thing.',
        spots: [
            spot('trunk', 'The open trunk', 'trunk', 3, 6),
            spot('liz', 'Princess Elizabeth', 'elizabeth', 8, 4),
            spot('leave', 'The travelling chest', 'chest', 10, 8)
        ]
    },
    {
        part: 'CHAPTER I',
        year: '1607',
        title: 'Two letters from Jamestown',
        place: 'England · The prince’s study',
        scene: 'study',
        age: 13,
        goal: 'Bring news to your father',
        intro: 'A packet from across the ocean bears your name. The clerk has another account of the very same day.',
        spots: [
            spot('gunner', 'The courier', 'courier', 2.5, 7),
            spot('council', 'The clerk’s copy', 'clerk', 7, 2, 'desk'),
            spot('newton', 'Adam Newton', 'newton', 4, 4),
            spot('king', 'King James', 'james', 10, 6, 'chair')
        ]
    },
    {
        part: 'CHAPTER II',
        year: '1609',
        title: 'A fair copy',
        place: 'Charlton · Sir Adam Newton’s house',
        scene: 'charlton',
        age: 15,
        goal: 'Set the drawing right',
        intro: 'Plaster dust sifts through the light. A joiner has cut a stair ornament to a drawing that looks right until you hold it to the window.',
        spots: [
            spot('join', 'The young joiner', 'joiner', 3, 7),
            spot('trace', 'The tracing bench', 'workbench', 7, 3),
            spot('credit', 'Adam Newton', 'newton', 10, 6)
        ]
    },
    {
        part: 'CHAPTER III',
        year: '1610',
        title: 'The shipwright',
        place: 'Woolwich · The royal dockyard',
        scene: 'yard',
        age: 16,
        goal: 'Give evidence for the hearing',
        intro: 'Beneath the Prince Royal, shavings cling to the tar on your shoes. Phineas Pett asks you to look at a rib before the king hears the workmen.',
        spots: [
            spot('pett', 'Phineas Pett', 'pett', 3, 7),
            spot('rib', 'Timber templates', 'workbench', 7, 2),
            spot('hearing', 'The king’s hearing', 'james', 10, 5),
            spot('brother', 'Prince Charles', 'charles', 8, 9, 'model')
        ]
    },
    {
        part: 'CHAPTER IV',
        year: '1611',
        title: 'Oberon',
        place: 'Whitehall · Behind the masque',
        scene: 'stage',
        age: 16,
        goal: 'Learn the cues and take the stage',
        intro: 'The audience is taking its seats. From the wrong side of the painted forest, you can see every pulley and every pair of working hands.',
        spots: [
            spot('anne', 'Queen Anne', 'anne', 3, 6),
            spot('cue', 'Rehearsal marks', 'lectern', 7, 3),
            spot('perform', 'The stagehand', 'stagehand', 10, 6)
        ]
    },
    {
        part: 'CHAPTER V',
        year: '1612',
        title: 'The town with his name',
        place: 'St James’s · The household papers',
        scene: 'study',
        age: 18,
        goal: 'Choose what the household records',
        intro: 'A town upriver from Jamestown now bears your name. Five years have passed since Tindall’s packet came. The clerk has kept your first reply.',
        spots: [
            spot('notice', 'The naming notice', 'desk', 3, 6),
            spot('old', 'The old packet', 'chest', 7, 3),
            spot('record', 'The household clerk', 'clerk', 10, 6)
        ]
    },
    {
        part: 'EPILOGUE',
        year: '1612',
        title: 'The next morning',
        place: 'St James’s · Henry’s rooms',
        scene: 'sickroom',
        age: 16,
        goal: 'Put his room in order',
        intro: 'Henry died on 6 November, aged eighteen. You are Elizabeth. The clerk has sharpened two quills again this morning.',
        spots: [
            spot('chair', 'Henry’s chair', 'chair', 3, 6),
            spot('charles', 'Your younger brother', 'charles', 7, 3),
            spot('book', 'The household book', 'clerk', 10, 6, 'desk')
        ]
    }
];
const choice = (text, act)=>({
        text,
        act
    });
const back = ()=>choice('Return to the room', closePage);
function reply(label, title, body) {
    page(label, title, body, [
        back()
    ]);
}
function clue(key) {
    state.flags[key] = true;
    saveGame();
    updateHUD();
}
function outcome(title, copy) {
    state.entries[state.chapter] = title;
    state.details[state.chapter] = copy;
    saveGame();
    page('ENTERED IN THE HOUSEHOLD BOOK', title, '<p>' + copy + '</p>', [
        choice(state.chapter === 6 ? 'Close the book' : 'Continue the story', advanceChapter)
    ]);
}
function interact(id) {
    const has = (key)=>!!state.flags[key];
    tone(318, .06);
    if (state.entries[state.chapter]) {
        outcome(state.entries[state.chapter], state.details[state.chapter]);
        return;
    }
    switch(id){
        case 'liz':
            reply('ELIZABETH STUART', 'One more thing', '<p>“Give it here, Harry. Nobody has thought to weigh my pockets.”</p><p>She holds her skirt out like a market basket.</p>');
            break;
        case 'trunk':
            page('THE OPEN TRUNK', 'What will you take?', '<p>Under the travelling linen lie three things small enough for Elizabeth’s pocket.</p>', [
                'Little wooden boat',
                'Carved horse',
                'Folded drawing'
            ].map((v)=>choice(v, ()=>{
                    state.keepsake = v;
                    clue('packed');
                    reply('ELIZABETH STUART', 'Safe in her keeping', '<p>She takes the ' + v.toLowerCase() + ' and closes her hand. “You can have it when we get there.”</p>');
                })));
            break;
        case 'leave':
            if (!has('packed')) reply('THE TRAVELLING CHEST', 'A little space remains', '<p>Choose something from the open trunk before the trunks go south.</p>');
            else outcome('A pocketful of Scotland', 'Elizabeth carried your ' + state.keepsake.toLowerCase() + ' across the border. You have both agreed that it still belongs to you.');
            break;
        case 'gunner':
            page('LETTER · JAMESTOWN, 22 JUNE 1607', 'Tindall writes to Henry', '<p class="paper">A report of safe arrival, a journal of the voyage and a drawing of the river. Your servant, Robert Tindall.</p><small>Adapted from Tindall’s letter to Prince Henry.</small>', [
                choice('Keep his assurance of safe arrival', ()=>{
                    clue('safe');
                    reply('EVIDENCE KEPT', 'Safe arrival', '<p>You fold the letter with the signature on the outside. Tindall is writing to his own patron.</p>');
                })
            ]);
            break;
        case 'council':
            page('LETTER · JAMESTOWN, 22 JUNE 1607', 'The council writes to London', '<p class="paper">We have built houses and sown wheat. Send assistance quickly. Our necessities press upon us.</p><small>Adapted from the council’s letter to the Virginia Company.</small>', [
                choice('Keep the appeal for relief', ()=>{
                    clue('relief');
                    reply('EVIDENCE KEPT', 'The request for help', '<p>The clerk lends you his copy. The council is writing to the people who pay for the venture.</p>');
                })
            ]);
            break;
        case 'newton':
            if (has('safe') && has('relief')) page('ADAM NEWTON', 'Read the signatures', '<p>“The same river. The same day. What do these leaves tell you when you lay them together?”</p>', [
                choice('Both writers think the settlement is secure', ()=>reply('ADAM NEWTON', 'Look at the appeal again', '<p>“If the council felt secure, why ask for help in such haste?”</p>')),
                choice('A safe landing still leaves a settlement needing help', ()=>{
                    clue('paired');
                    reply('EVIDENCE PAIRED', 'Two views of one day', '<p>“Precisely. Ask for someone who can answer both accounts. Their captain has come home.”</p>');
                })
            ]);
            else reply('ADAM NEWTON', 'Read the signatures', '<p>“Tindall answers to you. The council answers to the Company. Bring me both letters and we shall see what each wishes his reader to hear.”</p>');
            break;
        case 'king':
            {
                const opts = [];
                if (has('safe')) opts.push(choice('Report Tindall’s safe arrival', ()=>outcome('An acknowledgment for Tindall', 'James lets out a breath. “Good. Send the man my thanks.” The clerk puts a folded acknowledgment in the outgoing tray.')));
                if (has('relief')) opts.push(choice('Present the council’s appeal', ()=>outcome('The relief passage copied', 'James lifts the corner so his ink can dry. The clerk copies the appeal onto a sheet for the next meeting.')));
                if (has('paired')) opts.push(choice('Ask James to hear the returning captain', ()=>outcome('An invitation for the captain', 'James draws up a second chair. The clerk writes to the captain, asking him to speak to the council’s needs and Tindall’s account.')));
                page('KING JAMES', '“Well? Is your man alive?”', opts.length ? '<p>He is already turning back to his papers. You have time to lay one matter before him.</p>' : '<p>The packet is still with the courier. James puts his pen down and waits for you to fetch some news.</p>', [
                    ...opts,
                    back()
                ]);
                break;
            }
        case 'join':
            clue('heardJoin');
            reply('THE YOUNG JOINER', 'The turn of the leaf', '<p>“Master Newton wants the leaf to curl toward the landing, sir. I drew it from the underside. I thought the cut would turn it back.”</p>');
            break;
        case 'trace':
            tracing(false);
            break;
        case 'credit':
            if (!has('traced')) reply('ADAM NEWTON', 'A fair copy', '<p>“Bring me the corrected tracing. Hold the two leaves to the light.”</p>');
            else page('ADAM NEWTON', 'Whose hand corrected it?', '<p>The joiner waits in the passage.</p>', [
                choice('Enter the joiner’s name', ()=>outcome('The joiner named', 'Newton signs below the boy’s name. Before you leave, the joiner pulls a second, better drawing from inside his coat.')),
                choice('Deliver it under the prince’s name', ()=>outcome('A clean royal copy', 'Your name goes at the head of the sheet. The joiner gathers the tools in silence.'))
            ]);
            break;
        case 'pett':
            reply('PHINEAS PETT', 'One mark is enough', '<p>“Turn your eye to the middle notch. Match what’s cut in the rib to the template on the bench. Then you can tell the king what you saw with your own eyes.”</p>');
            break;
        case 'rib':
            timbers(0);
            break;
        case 'brother':
            page('PRINCE CHARLES', 'The model on the bench', '<p>Charles has cupped his hands beneath the model ship. “May I sail her?”</p>', [
                choice('Give him the model today', ()=>{
                    state.boat = 'given';
                    saveGame();
                    reply('PRINCE CHARLES', 'A boat of his own', '<p>He lifts her carefully, thumbs either side of the keel.</p>');
                }),
                choice('Promise to sail it together', ()=>{
                    state.boat = 'promised';
                    saveGame();
                    reply('PRINCE CHARLES', 'A promise for later', '<p>“Tomorrow, then.” He puts the boat back on its stand.</p>');
                })
            ]);
            break;
        case 'hearing':
            if (!has('timber')) reply('KING JAMES', 'What did you see?', '<p>“I can have any man’s opinion. Go to the bench and bring me an observation of your own.”</p>');
            else page('KING JAMES', 'Speak for the work', '<p>The timber fits its template. Pett watches from the rail. Charles is still near the model if you wish to speak to him first.</p>', [
                choice('Stake your name on Pett’s work', ()=>outcome('The prince stands with Pett', 'Pett inclines his head. When the Prince Royal goes into the water, he asks you to stand beside him.')),
                choice('Call the worker who cut the rib', ()=>outcome('A workman heard', 'A man with sawdust on his sleeves shows the king the marks. Pett makes a place for him aboard at the launch.')),
                back()
            ]);
            break;
        case 'anne':
            reply('ANNE OF DENMARK', 'Look where I look', '<p>Anne steps into the light and turns her head an inch. You follow her eyes before you notice your feet moving. “So will everyone else,” she says.</p>');
            break;
        case 'cue':
            rehearse(0);
            break;
        case 'perform':
            if (!has('cues')) reply('THE STAGEHAND', 'Your marks first', '<p>“From here you will hear the strings before you see the curtain. Go over the marks once, Your Highness.”</p>');
            else page('OBERON · IN PERFORMANCE', 'The painted forest sticks', '<p>The pulley squeaks. A boy in shirtsleeves is suddenly visible to the court.</p>', [
                choice('Hold the bow and keep every eye on you', ()=>outcome('A prince who held the room', 'The boy clears the rope while the audience watches you. In the wings he mouths his thanks.')),
                choice('Ask the musicians for one more bar', ()=>outcome('Four bars for the forest', 'The viol repeats its phrase. The painted trees part on the final note and Anne smiles.')),
                choice('Take the scenery in hand yourself', ()=>outcome('The prince at the pulley', 'The court sees the work it takes to make its magic. Elizabeth is the first to clap.'))
            ]);
            break;
        case 'notice':
            clue('named');
            reply('THE NAMING NOTICE', 'Henricus', '<p>Thomas Dale founded a new English settlement up the James River in 1611. They have named it Henricus, for you.</p><p>The clerk has left a space beneath the notice for your response.</p>');
            break;
        case 'old':
            clue('old');
            reply('THE OLD PACKET', 'Your first reply', '<p class="paper">' + state.entries[1] + '</p><p>' + state.details[1] + '</p>');
            break;
        case 'record':
            if (!has('named') || !has('old')) reply('THE HOUSEHOLD CLERK', 'Two papers on the desk', '<p>“Shall I fetch your first reply, sir? Read it beside the naming notice before I put this away.”</p>');
            else page('THE HOUSEHOLD CLERK', 'A line for Henricus', '<p>“What shall I put after the name, sir?”</p>', [
                choice('Acknowledge the honour', ()=>outcome('Thanks for the naming', 'The clerk enters the honour under your name.')),
                choice('Ask what supplies are needed', ()=>outcome('A question about provisions', 'The clerk copies your question onto the next outgoing letter.')),
                choice('Ask who lived on that ground', ()=>outcome('A question left open', 'The clerk leaves space for an answer. This household book contains none.'))
            ]);
            break;
        case 'chair':
            clue('chair');
            reply('ELIZABETH STUART', 'His chair', '<p>You push it under the desk. Its legs have worn four small hollows into the boards.</p>');
            break;
        case 'charles':
            clue('lastBoat');
            reply('PRINCE CHARLES', 'In the passage', state.boat === 'promised' ? '<p>Charles has fetched the model. “We had said we would sail her.” The mast catches the doorframe. You hold the door while he turns the boat sideways.</p>' : state.boat === 'given' ? '<p>The paint has worn from the model’s keel. Charles has sailed her often. He asks if he might keep her. You nod.</p>' : '<p>Charles stands by the door where the page used to wait for Henry. You stand beside him until he is ready to go in.</p>');
            break;
        case 'book':
            if (!has('lastBoat')) reply('THE HOUSEHOLD CLERK', 'Someone in the passage', '<p>“His little brother is here, my lady.”</p>');
            else page('ELIZABETH STUART', 'The second quill', '<p>Beneath the clerk’s papers lies the ' + state.keepsake.toLowerCase() + ' you carried south. The clerk asks where tomorrow’s letters should go.</p><p>“You might leave that line until tomorrow.”</p>', [
                choice('Carry the keepsake home', ()=>outcome('In Elizabeth’s keeping', 'You wrap the ' + state.keepsake.toLowerCase() + ' in a handkerchief. A messenger’s shoes pass Henry’s door and continue down the passage.')),
                choice('Leave it beside his quill', ()=>outcome('Beside the second quill', 'The clerk clears a space on the desk. Down the passage another door opens.'))
            ]);
            break;
    }
}
function tracing(flipped) {
    const art = '<div class="sample" aria-label="Master curls right. Copy curls ' + (flipped ? 'right' : 'left') + '">❧　│　<span style="display:inline-block;transform:scaleX(' + (flipped ? 1 : -1) + ')">❧</span></div>';
    page('TRACING BENCH', 'Match the carved leaves', art + '<p>The master drawing is on the left. Turn the thin copy against the window until its leaf curls the same way.</p>', [
        choice('Turn the tracing over', ()=>tracing(!flipped)),
        choice('Lay it on the master', ()=>{
            if (flipped) {
                clue('traced');
                reply('A FAIR COPY', 'Edge to edge', '<p>The two edges coincide. Newton is waiting for the corrected drawing.</p>');
            } else page('TRACING BENCH', 'The edges cross', '<p>The tips point away from one another.</p>', [
                choice('Try the tracing again', ()=>tracing(false))
            ]);
        }),
        back()
    ]);
}
function timbers(i) {
    const templates = [
        '▂▆▃',
        '▃▂▆',
        '▆▃▂'
    ];
    page('SHIPYARD · THE RIB', 'Find the matching template', '<div class="sample">' + templates[1] + '　│　' + templates[i] + '</div><p>The timber’s cuts are on the left. Slide a template into place on the right and compare all three depths.</p>', [
        choice('Slide to the next template', ()=>timbers((i + 1) % 3)),
        choice('Fit this template', ()=>{
            if (i === 1) {
                clue('timber');
                reply('MARKS MATCHED', 'The timber fits', '<p>Each notch seats cleanly. You have something of your own to say at the hearing.</p>');
            } else page('TIMBER BENCH', 'Daylight through the joint', '<p>The middle cut is riding high. Try the next pattern.</p>', [
                choice('Return to the bench', ()=>timbers(i))
            ]);
        }),
        back()
    ]);
}
function rehearse(n) {
    const moves = [
        'Turn',
        'Bow',
        'Lift your hand'
    ];
    const sequence = [
        0,
        2,
        1
    ];
    page('THE MASQUE · REHEARSAL', 'Follow the three cues', '<p class="paper">At the viol, turn. At the drum, lift your hand. At the bell, bow.</p><p>Beat ' + (n + 1) + ' of 3 · You hear the <strong>' + [
        'viol',
        'drum',
        'bell'
    ][n] + '</strong>.</p>', moves.map((m, i)=>choice(m, ()=>{
            if (i !== sequence[n]) {
                page('THE STAGEHAND', 'Take the cue again', '<p>“The court can wait another bar. Listen for the instrument.”</p>', [
                    choice('Repeat the beat', ()=>rehearse(n))
                ]);
                return;
            }
            tone([
                392,
                261,
                523
            ][n], .2);
            if (n < 2) rehearse(n + 1);
            else {
                clue('cues');
                reply('THE MASQUE', 'You know your marks', '<p>The stagehand lifts his lamp. In the hall the audience falls quiet.</p>');
            }
        })));
}

function drawScenery(c, scene) {
    const project = (x, y, z = 0)=>[
            Math.round(320 + 22 * (x - y)),
            Math.round(113 + 10 * (x + y) - z)
        ];
    const wall = (side, u, z)=>side === 'left' ? project(0, u, z) : project(u, 0, z);
    let seed = 31097 + scene.length;
    const noise = ()=>(seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
    const poly = (shade, ...p)=>{
        c.fillStyle = shade;
        c.beginPath();
        c.moveTo(...p[0]);
        for(let i = 1; i < p.length; i++)c.lineTo(...p[i]);
        c.closePath();
        c.fill();
    };
    const line = (shade, a, b, w = 1)=>{
        c.strokeStyle = shade;
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(...a);
        c.lineTo(...b);
        c.stroke();
    };
    const pixel = (x, y, w, h, shade)=>{
        c.fillStyle = shade;
        c.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const region = (s, u, end, low, high, shade)=>poly(shade, wall(s, u, low), wall(s, end, low), wall(s, end, high), wall(s, u, high));
    const stripe = (s, u, z, v, h, sh, width = 1)=>line(sh, wall(s, u, z), wall(s, v, h), width);
    const floor = (x, y, w, d, z, sh)=>poly(sh, project(x, y, z), project(x + w, y, z), project(x + w, y + d, z), project(x, y + d, z));
    const box = (x, y, w, d, h, z, top, left, right)=>{
        poly(left, project(x, y + d, z), project(x + w, y + d, z), project(x + w, y + d, z + h), project(x, y + d, z + h));
        poly(right, project(x + w, y, z), project(x + w, y + d, z), project(x + w, y + d, z + h), project(x + w, y, z + h));
        floor(x, y, w, d, z + h, top);
    };
    const candle = (x, y, z)=>{
        const [sx, sy] = project(x, y, z);
        pixel(sx - 2, sy - 2, 5, 2, '#976a36');
        pixel(sx, sy - 8, 2, 6, '#d3b87d');
        pixel(sx, sy - 12, 2, 4, '#ee9b49');
        pixel(sx + 1, sy - 11, 1, 2, '#fff4bf');
    };
    const window = (s, u, v, low, high, evening)=>{
        const shaded = s === 'left';
        region(s, u - .2, v + .2, low - 4, high + 4, shaded ? '#372d2a' : '#282e2a');
        region(s, u - .12, v + .13, low - 2, high + 2, shaded ? '#c5a575' : '#a28963');
        region(s, u, v, low, high, evening ? '#8f867b' : '#8fa9a7');
        const tones = evening ? [
            '#585f72',
            '#83838c',
            '#b19b89',
            '#d2aa78',
            '#dab478'
        ] : [
            '#687b88',
            '#81969c',
            '#91aaa9',
            '#b1c2b1',
            '#d5cca4'
        ];
        for(let i = 0; i < 5; i++)region(s, u, v, high - (i + 1) * (high - low) / 5, high - i * (high - low) / 5, tones[i]);
        for(let i = 0; i < 11; i++){
            const a = u + (v - u) * i / 11, b = u + (v - u) * (i + 1) / 11;
            const crown = low + 4 + noise() * 8;
            poly('#617672', wall(s, a, low), wall(s, b, low), wall(s, b, crown - 3), wall(s, (a + b) / 2, crown), wall(s, a, crown - 3));
        }
        const rows = 5, cols = Math.max(3, Math.round((v - u) * 1.7));
        for(let i = 0; i < cols; i++)for(let j = 0; j < rows; j++){
            const a = u + (v - u) * i / cols, b = u + (v - u) * (i + 1) / cols, l = low + (high - low) * j / rows, h = l + (high - low) / rows;
            line('#6d7974', wall(s, a, (l + h) / 2), wall(s, (a + b) / 2, h), .7);
            line('#6d7974', wall(s, (a + b) / 2, h), wall(s, b, (l + h) / 2), .7);
            if (j === 0) {
                line('#6d7974', wall(s, a, (l + h) / 2), wall(s, (a + b) / 2, l), .7);
                line('#6d7974', wall(s, (a + b) / 2, l), wall(s, b, (l + h) / 2), .7);
            }
        }
        for(let i = 0; i <= 3; i++){
            const a = u + (v - u) * i / 3;
            region(s, a - .047, a + .055, low, high, shaded ? '#6f624c' : '#575446');
            stripe(s, a + .06, low, a + .06, high, '#d0b98b');
        }
        region(s, u, v, low + (high - low) * .62, low + (high - low) * .62 + 2.5, '#776a52');
        region(s, u - .24, v + .24, low - 4, low - 1, '#cbb897');
        stripe(s, u - .27, low - 5, v + .25, low - 5, '#5c4939', 2);
    };
    const panel = (s, u, v, z, h, light)=>{
        const mid = light ? '#68432f' : '#513626';
        region(s, u, v, z, h, '#30271f');
        region(s, u + .065, v - .06, z + 1, h - 1, light ? '#97724c' : '#755238');
        region(s, u + .10, v - .105, z + 3, h - 3, '#382c24');
        region(s, u + .15, v - .14, z + 5, h - 5, mid);
        for(let i = 0; i < 4; i++){
            const a = u + .18 + noise() * Math.max(.1, v - u - .36);
            const l = z + 5 + noise() * 3;
            stripe(s, a, l, a + .01, h - 6 - noise() * 3, '#60432f', .7);
        }
    };
    const banner = (s, u, v, z, h, green)=>{
        region(s, u - .15, v + .15, h + 2, h + 4, '#b69b5f');
        const wool = green ? '#36594f' : '#803d39', pale = '#d3af68';
        const body = [
            wall(s, u, h),
            wall(s, v, h),
            wall(s, v, z + 4)
        ];
        for(let j = 5; j >= 0; j--)body.push(wall(s, u + (v - u) * j / 5, z + (j % 2 ? 0 : 3)));
        poly(wool, ...body);
        stripe(s, u + .10, z + 5, u + .10, h - 2, pale);
        stripe(s, v - .10, z + 5, v - .10, h - 2, pale);
        for(let k = 0; k < 10; k++){
            const a = u + .18 + (v - u - .3) * (k / 10);
            stripe(s, a, z + 4, a + .08, z + 7, '#a78e58');
            stripe(s, a, h - 3, a + .08, h - 6, '#a78e58');
        }
        const crest = (a, b)=>wall(s, u + (v - u) * a, z + (h - z) * b);
        const stag = [
            [
                .20,
                .49
            ],
            [
                .34,
                .44
            ],
            [
                .57,
                .45
            ],
            [
                .65,
                .60
            ],
            [
                .72,
                .67
            ],
            [
                .80,
                .66
            ],
            [
                .82,
                .62
            ],
            [
                .75,
                .60
            ],
            [
                .66,
                .45
            ],
            [
                .63,
                .37
            ],
            [
                .70,
                .34
            ],
            [
                .77,
                .40
            ],
            [
                .78,
                .35
            ],
            [
                .72,
                .29
            ],
            [
                .60,
                .32
            ],
            [
                .56,
                .40
            ],
            [
                .46,
                .39
            ],
            [
                .38,
                .31
            ],
            [
                .36,
                .20
            ],
            [
                .32,
                .20
            ],
            [
                .33,
                .34
            ],
            [
                .39,
                .41
            ],
            [
                .31,
                .40
            ],
            [
                .23,
                .33
            ],
            [
                .20,
                .25
            ],
            [
                .17,
                .26
            ],
            [
                .19,
                .38
            ],
            [
                .24,
                .42
            ]
        ];
        poly(pale, ...stag.map((p)=>crest(p[0], p[1])));
        for (const [a, b, d, e] of [
            [
                .70,
                .66,
                .64,
                .77
            ],
            [
                .64,
                .77,
                .61,
                .85
            ],
            [
                .64,
                .77,
                .69,
                .82
            ],
            [
                .72,
                .67,
                .75,
                .80
            ],
            [
                .75,
                .80,
                .80,
                .87
            ],
            [
                .75,
                .80,
                .72,
                .87
            ]
        ])line(pale, crest(a, b), crest(d, e), 1.5);
    };
    const rug = (x, y, w, d, stage)=>{
        const edge = stage ? '#ac8d52' : '#9c7954', inner = stage ? '#374d58' : '#713e3c';
        floor(x - .05, y + .09, w + .12, d + .07, 0, '#382d2a');
        for(let j = 0; j < Math.floor(d * 5); j++){
            line('#b29c78', project(x - .13, y + j / 5 + .09), project(x + .02, y + j / 5 + .09));
            line('#ac936d', project(x + w, y + j / 5 + .09), project(x + w + .14, y + j / 5 + .09));
        }
        floor(x, y, w, d, 0, edge);
        floor(x + .09, y + .09, w - .18, d - .18, 0, inner);
        floor(x + .22, y + .22, w - .44, d - .44, 0, '#bca06f');
        floor(x + .27, y + .27, w - .54, d - .54, 0, inner);
        const diamond = (cx, cy, r, sh)=>poly(sh, project(cx - r, cy), project(cx, cy - r * .80), project(cx + r, cy), project(cx, cy + r * .8));
        for(let a = x + .68; a < x + w - .3; a += .56)for(let b = y + .57; b < y + d - .33; b += .58)diamond(a, b, .09, '#a18160');
        for(let j = 1; j <= 3; j++){
            const cx = x + w * j / 4, cy = y + d / 2;
            diamond(cx, cy, .63, edge);
            diamond(cx, cy, .51, inner);
            diamond(cx, cy, .36, edge);
            diamond(cx, cy, .19, inner);
        }
    };
    const chest = (x, y, w, d)=>{
        box(x, y, w, d, 10, 0, '#806143', '#45392c', '#4b382b');
        box(x - .03, y - .03, w + .06, d + .06, 3, 10, '#a17e52', '#624830', '#72543a');
        for (const off of [
            .18,
            w - .21
        ]){
            floor(x + off, y, .09, d, 13, '#465052');
            poly('#475053', project(x + off, y + d, 13), project(x + off + .09, y + d, 13), project(x + off + .09, y + d, 0), project(x + off, y + d, 0));
        }
        const [sx, sy] = project(x + w * .50, y + d, 8);
        pixel(sx - 1, sy, 3, 3, '#b49453');
    };
    const glow = (x, y, r, inner)=>{
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, inner);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.fillRect(x - r, y - r, r * 2, r * 2);
    };
    c.save();
    c.imageSmoothingEnabled = false;
    const backdrop = c.createLinearGradient(0, 0, 0, 386);
    backdrop.addColorStop(0, '#101b21');
    backdrop.addColorStop(.60, '#202b2c');
    backdrop.addColorStop(1, '#101a1e');
    c.fillStyle = backdrop;
    c.fillRect(0, 0, 640, 386);
    glow(308, 170, 337, 'rgba(99,93,68,.23)');
    for(let i = 0; i < 650; i++){
        const x = noise() * 640, y = noise() * 386;
        pixel(x, y, noise() < .15 ? 2 : 1, 1, noise() < .5 ? 'rgba(208,193,153,.11)' : 'rgba(0,0,0,.18)');
    }
    for(let i = 5; i > 0; i--)poly('rgba(1,9,12,.12)', project(-.12, 0, -4 - i), project(12 + i * .12, 0, -5 - i), project(12 + i * .13, 12 + i * .13, -6 - i), project(0, 12 + i * .14, -5 - i));
    box(0, 0, 12, 12, 11, -11, '#71523a', '#463c32', '#352f2b');
    line('#927657', project(0, 12, -2), project(12, 12, -2));
    line('#72644f', project(12, 0, -2), project(12, 12, -2));
    for(let i = 0; i < 24; i++){
        const x = i * .5;
        let y = -(i * 7 % 5) * .51;
        while(y < 12){
            const a = Math.max(y, 0), b = Math.min(12, y + 2.58);
            if (b > a) {
                const planks = scene === 'yard' ? [
                    '#877956',
                    '#93835f',
                    '#7d7355',
                    '#968663',
                    '#807556'
                ] : scene === 'nursery' ? [
                    '#907c62',
                    '#97836b',
                    '#8d7964',
                    '#95826c',
                    '#897660'
                ] : [
                    '#8e6947',
                    '#94704c',
                    '#886648',
                    '#9b7650',
                    '#846345',
                    '#916c48'
                ];
                const sh = planks[Math.floor(noise() * planks.length)];
                floor(x, a, .497, b - a, 0, sh);
                line('#645440', project(x, a), project(x, b), .68);
                line('#6b5843', project(x, a), project(x + .49, a), .66);
                for(let k = 0; k < 2; k++){
                    const sx = x + .08 + noise() * .32, sy = a + noise() * (b - a), end = Math.min(b, sy + .12 + noise() * .8);
                    line(noise() < .5 ? '#ad906a' : '#7a634b', project(sx, sy), project(sx, end), .6);
                }
            }
            y += 2.58;
        }
    }
    if (scene === 'yard') {
        const water = [
            [
                32,
                168
            ],
            [
                278,
                56
            ],
            [
                339,
                82
            ],
            [
                320,
                112
            ],
            [
                56,
                232
            ],
            [
                32,
                221
            ]
        ];
        poly('#4c7378', ...water);
        c.save();
        c.beginPath();
        c.moveTo(...water[0]);
        water.slice(1).forEach((p)=>c.lineTo(...p));
        c.closePath();
        c.clip();
        for(let i = 0; i < 400; i++){
            const x = 25 + noise() * 320, y = 55 + noise() * 174;
            line(noise() < .35 ? '#a0b2a0' : noise() < .5 ? '#6e9291' : '#3e666c', [
                x,
                y
            ], [
                x + 3 + noise() * 12,
                y - 1
            ], .9);
        }
        c.restore();
        const hull = [
            [
                38,
                116
            ],
            [
                61,
                107
            ],
            [
                78,
                114
            ],
            [
                91,
                124
            ],
            [
                224,
                95
            ],
            [
                241,
                75
            ],
            [
                263,
                66
            ],
            [
                254,
                99
            ],
            [
                229,
                121
            ],
            [
                179,
                142
            ],
            [
                85,
                161
            ],
            [
                59,
                152
            ]
        ];
        poly('#40382d', ...hull);
        c.save();
        c.beginPath();
        c.moveTo(...hull[0]);
        hull.slice(1).forEach((p)=>c.lineTo(...p));
        c.closePath();
        c.clip();
        for(let j = 0; j < 9; j++){
            const y = 109 + j * 6;
            line(j % 3 ? '#9c7147' : '#b38c55', [
                33,
                y
            ], [
                84,
                y + 20
            ], 2);
            line(j % 3 ? '#916844' : '#b18b53', [
                83,
                y + 20
            ], [
                222,
                y - 13
            ], 2);
            line('#a27e4d', [
                222,
                y - 13
            ], [
                266,
                y - 43
            ], 2);
        }
        c.restore();
        for(let i = 0; i < 15; i++){
            const x = 85 + i * 9.2, y = 125 - i * 2.1;
            line('#4a3d2c', [
                x - 4,
                y + 24
            ], [
                x + 2,
                y - 11
            ], 3);
            line('#b18e62', [
                x - 5,
                y + 20
            ], [
                x + 1,
                y - 10
            ], 1);
        }
        line('#c2a574', [
            84,
            125
        ], [
            227,
            92
        ], 2);
        for (const [mx, my, tall] of [
            [
                93,
                124,
                62
            ],
            [
                147,
                110,
                87
            ],
            [
                214,
                95,
                56
            ]
        ]){
            line('#423d31', [
                mx,
                my
            ], [
                mx - 6,
                my - tall
            ], 3);
            line('#ac9266', [
                mx - 1,
                my - 2
            ], [
                mx - 7,
                my - tall
            ], 1);
            line('#514a3a', [
                mx - 5,
                my - tall + 3
            ], [
                mx - 37,
                my + 7
            ]);
            line('#716751', [
                mx - 4,
                my - tall + 7
            ], [
                mx + 32,
                my - 8
            ]);
            line('#ae956a', [
                mx - 22,
                my - tall + 19
            ], [
                mx + 9,
                my - tall + 10
            ], 2);
        }
        for (const [u, v] of [
            [
                .6,
                9.4
            ],
            [
                .7,
                7.5
            ]
        ]){
            line('#4d4635', project(u, v), project(u, v, 49), 5);
            line('#bb9a65', project(u, v, 46), project(u, v, 2), 1);
        }
        line('#594b34', project(.6, 9.45, 49), project(-1.6, 7.3, 65), 5);
        line('#a18352', project(.6, 9.45, 20), project(-.8, 7.8, 58), 3);
        line('#7f7457', project(-1.55, 7.35, 64), project(-1.55, 7.35, 28));
        for(let i = 0; i < 3; i++)box(2 + i * .07, .3 + i * .18, 4.2, .14, 3, i * 2.5, '#c6a06b', '#886b45', '#65553e');
        chest(9.7, .2, 1.0, .8);
        for(let a = 2; a <= 11; a += 2)box(a, 0, .15, .16, 16, 0, '#b2986c', '#806748', '#695740');
    } else {
        for (const side of [
            'left',
            'right'
        ]){
            const light = side === 'left', hi = 85;
            const stone = scene === 'nursery' || scene === 'charlton';
            region(side, 0, 12, 0, hi, stone ? light ? '#a89272' : '#826f58' : light ? '#987856' : '#836b50');
            if (stone) {
                for(let j = 0; j < 8; j++){
                    for(let i = -1; i < 10; i++){
                        const start = i * 1.57 + j % 2 * .78, a = Math.max(0, start), b = Math.min(12, start + 1.57);
                        if (b <= a) continue;
                        const palette = light ? [
                            '#aa957a',
                            '#a08b70',
                            '#ac997e',
                            '#b09b7e'
                        ] : [
                            '#86735e',
                            '#8f7961',
                            '#897560',
                            '#927c62'
                        ];
                        region(side, a + .018, b - .018, j * 10 + 1, j * 10 + 10, palette[Math.floor(noise() * 4)]);
                        stripe(side, a, j * 10 + 10, b, j * 10 + 10, light ? '#c0aa8b' : '#a18d73', .75);
                    }
                }
            } else {
                for(let j = 0; j < 320; j++){
                    const u = noise() * 12, z = noise() * hi;
                    stripe(side, u, z, Math.min(12, u + .01 + noise() * .065), z + .2, light ? 'rgba(80,53,33,.16)' : 'rgba(64,48,35,.18)');
                }
                for(let i = 0; i < 12; i++)panel(side, i + .04, i + .97, 3, 22, light);
                region(side, 0, 12, 22, 26, light ? '#775336' : '#60432e');
                stripe(side, 0, 26, 12, 26, '#b89266', 1);
                for(let i = 0; i <= 12; i += 3)region(side, Math.max(0, i - .08), Math.min(12, i + .08), 26, hi, '#604831');
            }
            region(side, 0, 12, 0, 3, light ? '#69543e' : '#594632');
            region(side, 0, 12, hi - 4, hi + 1, light ? '#684e38' : '#574333');
            stripe(side, 0, hi, 12, hi, light ? '#b59a72' : '#9f8768', 2);
            stripe(side, 0, hi - 5, 12, hi - 5, light ? '#907852' : '#81694c');
        }
        const bookcase = (s, u, v, base)=>{
            region(s, u, v, base, base + 47, '#392f27');
            for(let j = 0; j < 3; j++){
                const low = base + 2 + j * 15;
                region(s, u - .07, v + .07, low - 2, low, '#a17c52');
                let a = u + .08;
                while(a < v - .11){
                    const w = .065 + noise() * .12, ht = 6 + noise() * 6;
                    const cols = [
                        '#7d4835',
                        '#52615b',
                        '#96734b',
                        '#81826a',
                        '#945947',
                        '#66563c',
                        '#827059'
                    ];
                    region(s, a, Math.min(a + w, v - .08), low, low + ht, cols[Math.floor(noise() * cols.length)]);
                    if (w > .12) {
                        stripe(s, a, low + ht - 2, a + w, low + ht - 2, '#b79b6c', .75);
                    }
                    a += w + .023;
                }
            }
            region(s, u - .10, v + .10, base + 46, base + 49, '#ae875b');
            region(s, u - .05, u + .03, base, base + 47, '#896847');
            region(s, v - .05, v + .04, base, base + 47, '#74563c');
        };
        const hearth = (s, u, v)=>{
            region(s, u, v, 0, 39, '#715c48');
            region(s, u + .14, v - .14, 0, 35, '#a68e6b');
            region(s, u + .34, v - .34, 0, 28, '#332b27');
            region(s, u + .46, v - .46, 0, 24, '#412e24');
            region(s, u - .18, v + .18, 36, 40, '#c1a17a');
            const center = (u + v) / 2;
            for(let i = 0; i < 9; i++){
                const a = center - .46 + noise() * .9, h = 3 + noise() * 12;
                poly(i % 3 ? '#c77a38' : '#edb65d', wall(s, a - .12, 1), wall(s, a + .10, 1), wall(s, a + .05, h));
            }
            stripe(s, u + .35, 1, v - .38, 4, '#513e2d', 3);
            const fire = wall(s, center, 8);
            glow(fire[0], fire[1], 36, 'rgba(241,152,65,.13)');
        };
        if (scene === 'nursery') {
            window('left', 3.5, 7.2, 28, 74, false);
            banner('left', 8.2, 10.40, 21, 76, false);
            banner('right', 1.75, 4.10, 30, 79, true);
            hearth('right', 5.7, 8.5);
            chest(.32, 9.36, 1.16, 1.20);
            rug(3.05, 3.0, 5.9, 4.4, false);
        } else if (scene === 'study') {
            window('left', 2.05, 5.9, 30, 74, false);
            window('left', 7.15, 9.1, 30, 73, false);
            bookcase('right', 1.1, 4.9, 16);
            banner('right', 5.65, 7.55, 29, 78, false);
            hearth('right', 8.2, 10.6);
            rug(3.05, 3.5, 6.25, 3.9, false);
            chest(.35, 9.25, .75, 1.50);
        } else if (scene === 'charlton') {
            window('left', 3.4, 7.55, 26, 75, false);
            for(let u = .2; u < 11.8; u += 2.18){
                region('right', u, u + .12, 4, 78, '#796344');
                stripe('right', u + .07, 33, Math.min(11.93, u + 1.95), Math.min(72, 33 + (11.93 - u) * 20.7), '#9b7e53', 3);
                stripe('right', u + .10, 33, Math.min(11.96, u + 1.98), Math.min(72, 33 + (11.93 - u) * 20.7), '#c09b68');
            }
            region('right', .1, 11.8, 35, 39, '#755e41');
            for (const u of [
                1.5,
                4.8,
                8.1
            ]){
                box(u, .68, .16, .15, 48, 0, '#bc9c6e', '#8e714e', '#796143');
            }
            box(1.25, .28, 7.65, .58, 3, 32, '#ba9b72', '#826c4e', '#786045');
            for(let i = 0; i < 3; i++)box(1.5 + i * .03, 8.8 + i * .18, 2.4, .13, 3, 0, '#b99b73', '#806747', '#705c40');
            chest(9.4, .35, 1.3, .75);
            for(let i = 0; i < 55; i++){
                const p = project(1 + noise() * 6, .7 + noise() * 1.25);
                pixel(p[0], p[1], 2, 1, '#c0a682');
            }
        } else if (scene === 'stage') {
            for (const s of [
                'left',
                'right'
            ]){
                region(s, .12, 11.85, 12, 79, s === 'left' ? '#344d52' : '#30424c');
                for(let j = 0; j < 55; j++){
                    const u = .4 + noise() * 11.2, z = 23 + noise() * 50;
                    const p = wall(s, u, z);
                    pixel(p[0], p[1], 1, 1, j % 4 ? '#9a9b84' : '#d7c58f');
                }
                for(let k = 0; k < 19; k++){
                    const u = k * .63, h = 8 + noise() * 16;
                    poly('#3c514b', wall(s, u, 13), wall(s, u + .62, 13), wall(s, u + .3, 13 + h));
                }
                for (const center of [
                    1.0,
                    10.2
                ]){
                    for(let j = 0; j < 10; j++){
                        const a = center - .54 + j * .12;
                        const shades = [
                            '#562f37',
                            '#6e3440',
                            '#88434a',
                            '#984c4c',
                            '#69363b'
                        ];
                        poly(shades[j % 5], wall(s, a, 79), wall(s, a + .14, 79), wall(s, center + .06 + (a - center) * .35, 37), wall(s, a + .17, 8 + Math.sin(j) * 2), wall(s, a, 8 + Math.sin(j) * 2), wall(s, center + (a - center) * .35, 37));
                    }
                    stripe(s, center - .22, 37, center + .22, 37, '#c4a464', 2);
                }
                for(let j = 0; j < 12; j++){
                    const u = j + .02;
                    poly('#82414a', wall(s, u, 80), wall(s, u + .99, 80), wall(s, u + .83, 71), wall(s, u + .48, 67), wall(s, u + .14, 71));
                    stripe(s, u + .14, 71, u + .48, 67, '#ba985e');
                    stripe(s, u + .48, 67, u + .83, 71, '#ba985e');
                }
                region(s, 0, 12, 79, 83, '#a4814d');
            }
            rug(3, 3, 6, 4.3, true);
            for(let i = 1; i <= 5; i++){
                candle(i * 2, .20, 1);
                candle(.2, i * 2, 1);
            }
        } else {
            window('left', 3.4, 6.4, 33, 72, true);
            banner('right', 7, 9.3, 29, 78, true);
            hearth('right', 2.6, 5.0);
            rug(4.5, 4.4, 4.5, 3.3, false);
            const bx = .4, by = 7.3, bw = 1.8, bd = 3.1;
            box(bx, by, bw, bd, 8, 2, '#796346', '#5e4632', '#58422e');
            box(bx + .04, by + .06, bw - .08, bd - .12, 4, 10, '#d0c3a2', '#a49676', '#96856b');
            floor(bx + .04, by + 1, bw - .08, bd - 1.07, 14, '#697269');
            floor(bx + .2, by + .16, bw - .4, .55, 15, '#ded1ae');
            for (const xx of [
                bx,
                bx + bw
            ])for (const yy of [
                by,
                by + bd
            ]){
                box(xx, yy, .085, .085, 52, 0, '#a58152', '#6c5036', '#59432f');
            }
            box(bx - .12, by - .11, bw + .30, bd + .29, 3, 50, '#84795d', '#5c6251', '#464f45');
            poly('#536454', project(bx, by + bd, 50), project(bx + .48, by + bd, 50), project(bx + .26, by + bd, 23), project(bx + .35, by + bd, 9), project(bx, by + bd, 9));
            poly('#637460', project(bx + bw - .46, by, 50), project(bx + bw, by, 50), project(bx + bw, by, 10), project(bx + bw - .26, by, 10), project(bx + bw - .13, by, 23));
        }
        c.save();
        const corners = [
            project(0, 0),
            project(12, 0),
            project(12, 12),
            project(0, 12)
        ];
        c.beginPath();
        c.moveTo(...corners[0]);
        corners.slice(1).forEach((p)=>c.lineTo(...p));
        c.closePath();
        c.clip();
        const falloff = c.createLinearGradient(110, 165, 511, 275);
        falloff.addColorStop(0, 'rgba(231,191,124,.12)');
        falloff.addColorStop(.55, 'rgba(76,53,42,.04)');
        falloff.addColorStop(1, 'rgba(35,33,34,.22)');
        c.fillStyle = falloff;
        c.fillRect(50, 105, 540, 255);
        c.restore();
        if (scene !== 'stage') {
            const a = scene === 'study' ? 2.1 : 3.6, size = scene === 'sickroom' ? 2.7 : 3.2;
            c.save();
            for(let j = 0; j < 3; j++)for(let k = 0; k < 2; k++){
                const ya = a + j * size / 3, yb = ya + size / 3 - .08, xa = .65 + k * .8, xb = xa + .73;
                poly(scene === 'sickroom' ? 'rgba(172,165,146,.12)' : 'rgba(244,220,151,.17)', project(xa, ya + .22 * xa), project(xb, ya + .22 * xb), project(xb, yb + .22 * xb), project(xa, yb + .22 * xa));
            }
            c.restore();
        }
    }
    c.restore();
}

(function(JacobeanSprites) {
    const side = 96;
    const half = side >> 1;
    const paints = new Map();
    const sprites = new Map();
    function color(s) {
        let n = paints.get(s);
        if (n === undefined) {
            n = parseInt(s.replace('#', ''), 16);
            paints.set(s, n);
        }
        return n;
    }
    class Stack {
        layers = [];
        left = 0;
        right = 0;
        back = 0;
        front = 0;
        dot(x, y, z, paint) {
            x = Math.round(x);
            y = Math.round(y);
            z = Math.round(z);
            if (z < 0 || x < -half || x >= half || y < -half || y >= half) return;
            let layer = this.layers[z];
            if (!layer) layer = this.layers[z] = {
                pixels: new Uint32Array(side * side),
                left: x,
                right: x,
                back: y,
                front: y
            };
            layer.pixels[(y + half) * side + x + half] = color(paint);
            layer.left = Math.min(x, layer.left);
            layer.right = Math.max(x, layer.right);
            layer.back = Math.min(y, layer.back);
            layer.front = Math.max(y, layer.front);
            this.left = Math.min(x, this.left);
            this.right = Math.max(x, this.right);
            this.back = Math.min(y, this.back);
            this.front = Math.max(y, this.front);
        }
        box(x, y, z, w, d, h, p) {
            for(let k = 0; k < h; k++)for(let j = 0; j < d; j++)for(let i = 0; i < w; i++)this.dot(x + i, y + j, z + k, p);
        }
        oval(x, y, z, rx, ry, p) {
            for(let j = Math.ceil(y - ry); j <= Math.floor(y + ry); j++)for(let i = Math.ceil(x - rx); i <= Math.floor(x + rx); i++)if (((i - x) / rx) ** 2 + ((j - y) / ry) ** 2 <= 1) this.dot(i, j, z, p);
        }
        drum(x, y, z, rx, ry, h, p) {
            for(let k = 0; k < h; k++)this.oval(x, y, z + k, rx, ry, p);
        }
        line(a, b, p) {
            const steps = Math.max(1, ...a.map((v, i)=>Math.abs(v - b[i])));
            for(let n = 0; n <= steps; n++)this.dot(a[0] + (b[0] - a[0]) * n / steps, a[1] + (b[1] - a[1]) * n / steps, a[2] + (b[2] - a[2]) * n / steps, p);
        }
    }
    JacobeanSprites.Stack = Stack;
    function bake(m, angle, scale) {
        const canvas = document.createElement('canvas');
        const co = Math.cos(angle), si = Math.sin(angle);
        const ax = .83 * (co - si) * scale, bx = .83 * (-si - co) * scale;
        const ay = .41 * (co + si) * scale, by = .41 * (co - si) * scale;
        const det = ax * by - bx * ay;
        function bounds(x0, x1, y0, y1, z) {
            const xx = [
                ax * x0 + bx * y0,
                ax * x1 + bx * y0,
                ax * x0 + bx * y1,
                ax * x1 + bx * y1
            ];
            const yy = [
                ay * x0 + by * y0,
                ay * x1 + by * y0,
                ay * x0 + by * y1,
                ay * x1 + by * y1
            ].map((v)=>v - z * scale);
            return [
                Math.floor(Math.min(...xx)) - 1,
                Math.ceil(Math.max(...xx)) + 1,
                Math.floor(Math.min(...yy)) - 1,
                Math.ceil(Math.max(...yy)) + 1
            ];
        }
        const whole = bounds(m.left - 2, m.right + 2, m.back - 2, m.front + 2, 0);
        const anchorX = 2 - whole[0], anchorY = Math.ceil(m.layers.length * scale) + 3 - whole[2];
        canvas.width = whole[1] - whole[0] + 5;
        canvas.height = anchorY + whole[3] + 4;
        const ctx = canvas.getContext('2d');
        const image = ctx.createImageData(canvas.width, canvas.height);
        const bytes = image.data;
        m.layers.forEach((l, z)=>{
            const b = bounds(l.left - .5, l.right + .5, l.back - .5, l.front + .5, z);
            const above = m.layers[z + 1];
            for(let sy = b[2]; sy <= b[3]; sy++)for(let sx = b[0]; sx <= b[1]; sx++){
                for(let face = 0; face < 2; face++){
                    const dx = sx + .35, dy = sy + .5 + z * scale - face * .75 * scale;
                    const u = Math.round((by * dx - bx * dy) / det), v = Math.round((ax * dy - ay * dx) / det);
                    if (u < l.left || u > l.right || v < l.back || v > l.front) continue;
                    const ix = (v + half) * side + u + half, fill = l.pixels[ix];
                    if (!fill) continue;
                    const expX = l.pixels[ix - 1] ? 0 : 1, expY = l.pixels[ix + side] ? 0 : 1;
                    const normalU = expX - (l.pixels[ix + 1] ? 0 : 1);
                    const normalV = expY - (l.pixels[ix - side] ? 0 : 1);
                    const top = !(above && above.pixels[ix]);
                    const light = (top ? 1.06 : .93) - .055 * (normalU * ax - normalV * bx) - face * .12;
                    const i = ((sy + anchorY) * canvas.width + sx + anchorX) * 4;
                    bytes[i] = (fill >> 16) * light;
                    bytes[i + 1] = (fill >> 8 & 255) * light;
                    bytes[i + 2] = (fill & 255) * light;
                    bytes[i + 3] = 255;
                    break;
                }
            }
        });
        ctx.putImageData(image, 0, 0);
        return {
            bitmap: canvas,
            anchorX,
            anchorY
        };
    }
    const noble = {
        cloth: '713a3d',
        light: 'a95048',
        trim: 'e5b86d',
        hair: 'a45930',
        skin: 'dfaa7f'
    };
    const people = {
        henry: noble,
        elizabeth: {
            cloth: '365469',
            light: '577b8c',
            trim: 'd3ab64',
            hair: '975333',
            skin: 'e3b38b',
            skirt: true
        },
        james: {
            cloth: '412e43',
            light: '644454',
            trim: 'd3a852',
            hair: '654335',
            skin: 'd19b7c',
            hat: '302734',
            beard: true
        },
        newton: {
            cloth: '373c40',
            light: '5a5d56',
            trim: '8c745b',
            hair: '847a68',
            skin: 'd0a581',
            hat: '383631',
            beard: true
        },
        courier: {
            cloth: '64563e',
            light: '917a4f',
            trim: '936f45',
            hair: '593d2b',
            skin: 'bd835e',
            hat: '584636'
        },
        clerk: {
            cloth: '394c51',
            light: '587079',
            trim: '99845c',
            hair: '59473b',
            skin: 'd4a384',
            hat: '373e45'
        },
        charles: {
            cloth: '515672',
            light: '6d7796',
            trim: 'c0a36a',
            hair: '996337',
            skin: 'e2af89'
        },
        anne: {
            cloth: '64374d',
            light: '995773',
            trim: 'dcb765',
            hair: 'a97b4c',
            skin: 'e3b697',
            skirt: true
        },
        pett: {
            cloth: '485d58',
            light: '63847a',
            trim: '967d56',
            hair: '684c3d',
            skin: 'ba8a67',
            beard: true
        },
        joiner: {
            cloth: '926741',
            light: 'b28759',
            trim: '775039',
            hair: '6c4431',
            skin: 'cf986c',
            hat: '705045'
        },
        stagehand: {
            cloth: '444756',
            light: '686676',
            trim: '9b855b',
            hair: '463b35',
            skin: 'bf926f',
            hat: '594537'
        }
    };
    function figure(role, swing) {
        const m = new Stack(), p = people[role] || people.clerk;
        const royal = [
            'henry',
            'james',
            'elizabeth',
            'anne',
            'charles'
        ].includes(role);
        const labour = [
            'courier',
            'pett',
            'joiner',
            'stagehand'
        ].includes(role);
        for (const s of [
            -1,
            1
        ]){
            const stride = swing * s;
            m.drum(stride + 1, s * 3, 0, 3.1, 1.9, 2, '322d2d');
            m.drum(stride + 2, s * 3, 2, 2, 1.65, 1, '57453b');
            m.drum(stride * .65, s * 3, 3, 1.55, 1.5, 5, labour ? '785941' : 'a89b89');
            m.drum(stride * .35, s * 3, 8, 2, 1.7, 3, labour ? '785941' : 'a89b89');
            m.drum(0, s * 3, 11, 3.1, 2.65, 4, p.cloth);
            m.oval(0, s * 3, 11, 2.9, 2.3, p.trim);
        }
        if (p.skirt) {
            for(let z = 2; z < 19; z++){
                const r = 1 - (z - 2) / 20;
                m.oval(-.4, 0, z, 3.2 + 3 * r, 3.6 + 5 * r, z === 3 || z === 5 ? p.trim : p.cloth);
                if (z > 5) m.line([
                    3 + 2 * r,
                    -2 * r,
                    z
                ], [
                    3 + 2 * r,
                    2 * r,
                    z
                ], p.light);
            }
        } else {
            for(let z = 14; z < 19; z++){
                m.oval(0, 0, z, 3.5, 5.1, z === 16 ? '403331' : p.cloth);
                if (z === 16) m.box(3, -1, z, 1, 2, 1, p.trim);
            }
        }
        for(let z = 18; z < 28; z++){
            const r = 4 + Math.sin((z - 18) / 10 * Math.PI) * 1.18;
            m.oval(0, 0, z, 3.4, r, p.cloth);
            if (z % 3 === 1) m.dot(3, 0, z, p.trim);
            if (royal && z % 2 === 0) {
                m.dot(3, 2, z, p.light);
                m.dot(3, -2, z, p.light);
            }
        }
        for (const s of [
            -1,
            1
        ]){
            const arm = -s * swing * .62;
            for(let z = 23; z <= 27; z++)m.oval(-.2, s * 4.9, z, 2.8, 2, z === 24 ? p.light : p.cloth);
            m.drum(arm * .5, s * 5.4, 19, 1.65, 1.6, 5, p.cloth);
            m.oval(arm, s * 5.3, 19, 1.85, 1.7, 'ddcbb3');
            m.drum(arm + .3, s * 5.4, 16, 1.5, 1.3, 3, p.skin);
        }
        m.drum(0, 0, 27, 1.65, 1.65, 2, p.skin);
        m.oval(.3, 0, 27, 3.8, 4.4, 'bda993');
        m.oval(.4, 0, 28, 3.7, 4.1, labour ? 'cdbda2' : 'f3e6c8');
        if (royal || role === 'newton') for (const s of [
            -1,
            1
        ])m.box(2, s * 2, 27, 2, 1, 1, 'eee1c4');
        for(let z = 29; z <= 35; z++){
            const r = z === 29 ? 2.3 : z === 35 ? 2.65 : 3.3;
            m.oval(.2, 0, z, r, r, p.skin);
            m.box(-2, -2, z, 2, 5, 1, p.hair);
            if (z >= 32) {
                m.dot(0, -3, z, p.hair);
                m.dot(0, 3, z, p.hair);
            }
        }
        m.dot(4, 0, 32, p.skin);
        m.dot(4, 0, 31, 'c68d69');
        for (const s of [
            -1,
            1
        ]){
            m.dot(3, s * 2, 33, '453229');
            m.dot(3, s * 2, 34, p.hair);
            m.dot(0, s * 3, 31, p.skin);
        }
        if (p.beard) {
            m.oval(1, 0, 29, 2.5, 2.65, p.hair);
            m.dot(2, 0, 28, p.hair);
            m.dot(3, 0, 30, p.hair);
        }
        m.oval(-.4, 0, 35, 3.65, 3.55, p.hair);
        m.oval(-.7, 0, 36, 3.15, 3.2, p.hair);
        if (role === 'henry' || p.skirt) for (const s of [
            -1,
            1
        ]){
            m.box(-2, s * 3, 30, 2, 1, 5, p.hair);
            m.dot(-1, s * 3, 35, 'bf8050');
        }
        if (p.skirt) m.drum(-3, 0, 33, 2.5, 2.6, 4, p.hair);
        if (p.hat) {
            m.oval(-.4, 0, 35, 4.85, 4.35, p.hat);
            m.drum(-.6, 0, 36, 3.4, 3.5, 2, p.hat);
            if (role === 'james') {
                m.oval(-.8, 0, 37, 3.6, 3.55, p.trim);
                m.oval(-.8, 0, 38, 3, 3, p.hat);
                m.line([
                    -2,
                    -2,
                    36
                ], [
                    -3,
                    -4,
                    40
                ], 'd5c1a3');
            }
        }
        if (role === 'courier') {
            for(let z = 18; z < 28; z++)m.dot(3, Math.round((z - 22) * .7), z, 'aa7c49');
            m.box(-1, 5, 14, 4, 3, 5, '735038');
            m.box(1, 6, 17, 2, 2, 1, 'c19a6f');
        }
        if (role === 'pett' || role === 'joiner') m.box(3, -2, 14, 1, 5, 9, '947452');
        return m;
    }
    const oak = '785033', edge = 'b18a5b', dark = '4e362a', wood = '916a47', iron = '545452', brass = 'd1a85a';
    function planks(m, x, y, z, w, d, paint) {
        m.box(x, y, z, w, d, 2, paint);
        for(let j = 1; j < d; j += 5){
            m.line([
                x + 1,
                y + j,
                z + 2
            ], [
                x + w - 2,
                y + j,
                z + 2
            ], wood);
            m.line([
                x + 4 + j % 3,
                y + j + 1,
                z + 2
            ], [
                x + Math.floor(w * .6),
                y + j + 1,
                z + 2
            ], paint);
        }
    }
    function legs(m, w, d, h) {
        for (const x of [
            -w,
            w
        ])for (const y of [
            -d,
            d
        ]){
            m.box(x - 1, y - 1, 0, 3, 3, h, dark);
            m.box(x - 2, y - 2, 2, 4, 4, 2, oak);
            m.box(x - 2, y - 2, h - 5, 4, 4, 3, wood);
        }
    }
    function table(m, w, d, h) {
        legs(m, w - 3, d - 3, h);
        m.box(-w + 1, -d + 1, h - 4, w * 2 - 1, d * 2 - 1, 4, oak);
        planks(m, -w, -d, h, w * 2 + 1, d * 2 + 1, edge);
    }
    function ship(m, z) {
        for(let k = 0; k < 5; k++){
            for(let x = -13; x <= 13; x++){
                const radius = Math.max(.1, (1 - Math.abs(x) / 14) * (1.6 + k * .65));
                m.box(x, -Math.floor(radius), z + k, 1, 2 * Math.floor(radius) + 1, 1, k === 3 ? brass : k === 4 ? wood : dark);
            }
        }
        m.box(-8, -2, z + 5, 5, 5, 2, oak);
        m.line([
            8,
            0,
            z + 4
        ], [
            17,
            0,
            z + 8
        ], edge);
        for (const [x, h] of [
            [
                -7,
                10
            ],
            [
                1,
                15
            ],
            [
                7,
                9
            ]
        ]){
            m.line([
                x,
                0,
                z + 3
            ], [
                x,
                0,
                z + h
            ], dark);
            m.line([
                x,
                -4,
                z + h - 3
            ], [
                x,
                4,
                z + h - 3
            ], wood);
            for(let k = 0; k < 4; k++)m.box(x + Math.round(Math.sin(k * .9)), -3, z + h - 4 - k, 1, 7, 1, k % 3 ? 'd7c49e' : 'ebd8ae');
            m.line([
                x,
                0,
                z + h - 1
            ], [
                x - 5,
                0,
                z + 4
            ], '93867a');
        }
    }
    function furniture(kind) {
        const m = new Stack();
        switch(kind){
            case 'bed':
                legs(m, 20, 10, 6);
                m.box(-22, -12, 6, 45, 25, 3, oak);
                m.box(-21, -11, 9, 42, 23, 3, 'd9ccac');
                m.box(-20, -11, 12, 28, 23, 2, '79464b');
                m.box(4, -11, 13, 2, 23, 1, 'c09068');
                m.box(11, -8, 12, 7, 17, 3, 'efe0c4');
                for (const x of [
                    -22,
                    21
                ])for (const y of [
                    -12,
                    12
                ]){
                    m.box(x - 1, y - 1, 6, 3, 3, x > 0 ? 26 : 13, dark);
                    m.drum(x, y, x > 0 ? 32 : 19, 2, 2, 2, edge);
                }
                m.box(20, -11, 10, 2, 23, 15, oak);
                m.box(20, -11, 25, 3, 23, 2, edge);
                break;
            case 'scenery':
                table(m, 19, 8, 6);
                for (const s of [
                    -1,
                    1
                ])m.box(s * 15, -4, 8, 3, 4, 25, dark);
                m.box(-16, -4, 31, 34, 3, 3, edge);
                for(let i = -14; i <= 14; i++)for(let z = 10; z <= 30; z++){
                    const peak = 15 + Math.floor(6 * Math.abs(Math.sin(i * .19)));
                    m.dot(i, -3, z, z > peak ? '678286' : z > peak - 3 ? '8b9a87' : '425d55');
                }
                break;
            case 'desk':
            case 'workbench':
            case 'model':
            case 'table':
                {
                    const w = kind === 'workbench' ? 22 : kind === 'model' ? 16 : 19, d = kind === 'model' ? 8 : 10;
                    table(m, w, d, 14);
                    if (kind === 'desk') {
                        m.box(-11, -6, 17, 12, 8, 1, 'e2d1a7');
                        m.box(-12, -5, 18, 12, 7, 1, 'f0dbac');
                        for(let j = 0; j < 3; j++)m.line([
                            -10,
                            -4 + j * 2,
                            19
                        ], [
                            -4 + j % 2,
                            -4 + j * 2,
                            19
                        ], 'aa916b');
                        m.box(6, -5, 17, 6, 8, 2, '75443a');
                        m.box(6, -5, 18, 6, 1, 1, brass);
                        m.drum(9, 5, 17, 1.9, 1.9, 3, '333b39');
                        m.line([
                            9,
                            5,
                            19
                        ], [
                            12,
                            4,
                            25
                        ], 'e2d7bd');
                        m.drum(-13, 7, 17, 2.2, 2.2, 1, brass);
                        m.drum(-13, 7, 18, 1.4, 1.4, 5, 'e5c69b');
                        m.dot(-13, 7, 23, 'ffe598');
                    } else if (kind === 'model') ship(m, 17);
                    else if (kind === 'workbench') {
                        m.box(-18, -5, 17, 28, 4, 2, 'c19564');
                        m.box(-18, 1, 17, 22, 3, 2, 'b78c61');
                        m.line([
                            11,
                            -4,
                            17
                        ], [
                            13,
                            5,
                            17
                        ], dark);
                        m.box(10, -5, 18, 6, 3, 2, iron);
                        for(let i = 0; i < 5; i++)m.dot(-7 + i * 3, 6 - i % 2, 17, edge);
                    }
                    break;
                }
            case 'chair':
                legs(m, 5, 5, 9);
                m.box(-7, -7, 9, 15, 15, 2, oak);
                m.box(-5, -5, 11, 12, 12, 2, '824746');
                for (const j of [
                    -6,
                    6
                ])m.box(-7, j - 1, 10, 2, 3, 17, oak);
                m.box(-7, -6, 18, 2, 14, 6, '805041');
                m.box(-7, -7, 25, 3, 15, 2, edge);
                break;
            case 'lectern':
                m.box(-6, -6, 0, 13, 13, 2, dark);
                m.box(-2, -2, 2, 5, 5, 16, oak);
                m.box(-6, -5, 15, 13, 11, 2, wood);
                for(let x = -7; x <= 7; x++){
                    const z = 21 - Math.floor((x + 7) / 4);
                    m.box(x, -8, z, 1, 17, 2, edge);
                    if (Math.abs(x) < 6) m.box(x, -6, z + 2, 1, 13, 1, 'e1cfad');
                }
                break;
            case 'crate':
            case 'trunk':
            case 'chest':
            default:
                {
                    const w = kind === 'crate' ? 9 : 14, d = kind === 'crate' ? 9 : 8, h = kind === 'crate' ? 15 : 12;
                    planks(m, -w, -d, 0, w * 2 + 1, d * 2 + 1, wood);
                    m.box(-w, -d, 2, w * 2 + 1, d * 2 + 1, h - 3, oak);
                    for(let z = 3; z < h - 1; z += 4)m.box(-w, -d, z, w * 2 + 1, d * 2 + 1, 1, wood);
                    planks(m, -w, -d, h - 1, w * 2 + 1, d * 2 + 1, wood);
                    if (kind === 'crate') {
                        for (const x of [
                            -w,
                            w - 2
                        ])m.box(x, -d, 0, 3, d * 2 + 1, h + 2, edge);
                        m.line([
                            -w + 2,
                            d,
                            2
                        ], [
                            w - 2,
                            d,
                            h - 2
                        ], edge);
                    } else {
                        for (const x of [
                            -w + 4,
                            w - 5
                        ])m.box(x, -d, 0, 2, d * 2 + 1, h + 2, iron);
                        m.box(-1, d, 7, 3, 1, 4, brass);
                    }
                }
        }
        return m;
    }
    function paintAt(c, x, y, key, create, shadowWidth) {
        let sprite = sprites.get(key);
        if (!sprite) {
            sprite = create();
            sprites.set(key, sprite);
            if (sprites.size > 320) {
                const first = sprites.keys().next();
                if (!first.done) sprites.delete(first.value);
            }
        }
        c.save();
        c.fillStyle = 'rgba(30,24,26,0.24)';
        c.beginPath();
        c.ellipse(Math.round(x + 1), Math.round(y + 1), shadowWidth, shadowWidth * .36, 0, 0, Math.PI * 2);
        c.fill();
        c.imageSmoothingEnabled = false;
        c.drawImage(sprite.bitmap, Math.round(x - sprite.anchorX), Math.round(y - sprite.anchorY));
        c.restore();
    }
    function person(c, x, y, role, facing, step, age) {
        const yaw = (Math.round(facing / (Math.PI * 2) * 16) % 16 + 16) % 16;
        const travel = Math.round(Math.sin(step) * 3);
        const scale = role === 'henry' ? age < 11 ? .76 : age < 15 ? .86 : .97 : role === 'charles' ? .76 : role === 'elizabeth' && age < 14 ? .88 : 1;
        const key = 'p/' + role + '/' + scale + '/' + yaw + '/' + travel;
        paintAt(c, x, y, key, ()=>bake(figure(role, travel), yaw * Math.PI / 8, scale), 6.5 * scale);
    }
    JacobeanSprites.person = person;
    function prop(c, x, y, kind) {
        paintAt(c, x, y, 'f/' + kind, ()=>bake(furniture(kind), 0, 1), kind === 'chair' ? 8 : kind === 'bed' ? 24 : 16);
    }
    JacobeanSprites.prop = prop;
})(JacobeanSprites || (JacobeanSprites = {}));
function drawFigure(c, x, y, role, facing, step, age) {
    JacobeanSprites.person(c, x, y, role, facing, step, age);
}
function drawFurniture(c, x, y, kind) {
    JacobeanSprites.prop(c, x, y, kind);
}
var JacobeanSprites;

function fresh() {
    return {
        version: 1,
        chapter: 0,
        keepsake: '',
        boat: '',
        entries: [],
        details: [],
        flags: {},
        started: false,
        finished: false
    };
}
const slot = 'henrys-hand.book.v1';
function readProgress() {
    const plain = (v)=>typeof v === 'string' && v.length < 1200 && !/[<>&]/.test(v);
    try {
        const s = JSON.parse(localStorage.getItem(slot) || 'null');
        if (s?.version === 1 && Number.isInteger(s.chapter) && s.chapter >= 0 && s.chapter < chapters.length && [
            s.entries,
            s.details
        ].every((a)=>Array.isArray(a) && a.length <= chapters.length && a.every(plain)) && s.flags && typeof s.flags === 'object' && Object.values(s.flags).every((v)=>typeof v === 'boolean') && plain(s.keepsake) && [
            '',
            'given',
            'promised'
        ].includes(s.boat) && typeof s.started === 'boolean' && typeof s.finished === 'boolean') return s;
    } catch  {}
    return fresh();
}
let state = readProgress();
const byId = (id)=>document.getElementById(id);
const dialog = byId('dialog'), world = byId('world'), ctx = world.getContext('2d');
const held = new Set();
let inGame = false;
let sceneLayer;
let audioCtx, enabled = false;
try {
    enabled = localStorage.getItem('henrys-hand.audio') === 'on';
} catch  {}
function soundLabels() {
    for (const id of [
        'coverSound',
        'soundBtn'
    ]){
        const b = byId(id);
        b.textContent = enabled ? 'Sound on' : 'Sound off';
        b.setAttribute('aria-pressed', String(enabled));
        b.setAttribute('aria-label', enabled ? 'Turn sound off' : 'Turn sound on');
    }
}
function wake() {
    if (!enabled) return;
    try {
        audioCtx ??= new AudioContext();
        if (audioCtx.state === 'suspended') void audioCtx.resume().catch(()=>{});
    } catch  {}
}
function tone(freq, duration, vol = .035, shape = 'sine') {
    if (!enabled || !audioCtx || audioCtx.state !== 'running') return;
    const a = audioCtx, o = a.createOscillator(), g = a.createGain();
    o.type = shape;
    o.frequency.value = freq;
    g.gain.setValueAtTime(.0001, a.currentTime);
    g.gain.exponentialRampToValueAtTime(vol, a.currentTime + .012);
    g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + duration + .015);
    o.connect(g);
    g.connect(a.destination);
    o.start();
    o.stop(a.currentTime + duration + .025);
}
function toggleSound() {
    enabled = !enabled;
    try {
        localStorage.setItem('henrys-hand.audio', enabled ? 'on' : 'off');
    } catch  {}
    wake();
    tone(392, .4);
    soundLabels();
}
byId('soundBtn').onclick = byId('coverSound').onclick = toggleSound;
function saveGame() {
    try {
        localStorage.setItem(slot, JSON.stringify(state));
    } catch  {}
}
function page(label, title, body, choices) {
    held.clear();
    dialog.classList.toggle('portrait', label === 'ADAM NEWTON');
    byId('dlabel').textContent = label;
    byId('dtitle').textContent = title;
    byId('dbody').innerHTML = body;
    const box = byId('choices');
    box.replaceChildren();
    for (const option of choices){
        const b = document.createElement('button');
        b.textContent = option.text;
        b.onclick = ()=>{
            wake();
            option.act();
        };
        box.append(b);
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    box.querySelector('button')?.focus({
        preventScroll: true
    });
}
function closePage() {
    if (dialog.open) dialog.close();
}
byId('dismiss').onclick = closePage;
const theChapter = ()=>chapters[state.chapter];
function updateCover() {
    byId('begin').textContent = state.finished ? 'Open the household book' : state.started ? 'Continue the story' : 'Begin the story';
}
function help() {
    page('CONTROLS', 'How to play', '<p>Tap a person or a diamond to walk over and speak. Tap bare floor to explore. Select a name in the scene list to go there immediately.</p><p>On a keyboard, use WASD or the arrow keys to move. Press E or Space near a person or object, J for the journal, and Escape to close a page.</p><p>The household book saves your evidence and decisions in this browser. Music and sound can be switched on at the top of the screen.</p>', [
        choice('Back', closePage)
    ]);
}
byId('how').onclick = help;
function journal() {
    let lines = state.entries.map((e, i)=>'<li><b>' + chapters[i].year + ' · ' + e + '</b><br>' + state.details[i] + '</li>').join('');
    if (!lines) lines = '<li>Your household record begins with the journey south.</li>';
    let note = '';
    if (state.chapter === 1) {
        note = '<p><b>Evidence in hand</b><br>' + ([
            state.flags.safe ? 'Tindall’s assurance' : '',
            state.flags.relief ? 'The council’s appeal' : '',
            state.flags.paired ? 'Two accounts compared' : ''
        ].filter(Boolean).join(' · ') || 'No letters kept yet') + '</p>';
    }
    page('THE HOUSEHOLD BOOK', 'Journal', note + '<ul>' + lines + '</ul>', [
        choice('Return', closePage),
        choice('Controls', help)
    ]);
}
byId('journalBtn').onclick = journal;
function credits() {
    page('THE HOUSEHOLD BOOK · 1603–1612', 'In Elizabeth’s keeping', '<p>' + state.details[6] + '</p><p>Henry Frederick Stuart died on 6 November 1612. His younger brother Charles became the heir. At Henricus, named for Henry, English settlement displaced the Arrohateck people.</p><small>The letters, the ship, the masque and the succession are historical. Private conversations, visits, puzzles and household outcomes are dramatized.</small>', [
        choice('Read your household record', journal),
        choice('Return to title', toTitle),
        choice('Begin a new story', confirmNew)
    ]);
}
function confirmNew() {
    page('NEW STORY', 'Start a new household book?', '<p>This replaces the saved story in this browser.</p>', [
        choice('Keep this book', closePage),
        choice('Start from Scotland', ()=>{
            state = fresh();
            startGame();
        })
    ]);
}
function advanceChapter() {
    if (state.chapter === chapters.length - 1) {
        state.finished = true;
        saveGame();
        updateCover();
        credits();
        return;
    }
    state.chapter++;
    saveGame();
    closePage();
    enterRoom();
    tone(330, .4);
}
function startGame() {
    wake();
    state.started = true;
    saveGame();
    inGame = true;
    byId('cover').hidden = true;
    byId('game').hidden = false;
    closePage();
    enterRoom();
    if (state.finished) credits();
    else if (state.entries[state.chapter]) outcome(state.entries[state.chapter], state.details[state.chapter]);
}
function toTitle() {
    inGame = false;
    held.clear();
    path = [];
    pending = null;
    closePage();
    byId('game').hidden = true;
    byId('cover').hidden = false;
    updateCover();
    window.scrollTo(0, 0);
}
byId('begin').onclick = startGame;
byId('toTitle').onclick = toTitle;
const furniture = new Set([
    'desk',
    'chest',
    'workbench',
    'model',
    'crate',
    'scenery',
    'chair',
    'lectern',
    'bed',
    'trunk',
    'table'
]);
function updateHUD() {
    const ch = theChapter();
    byId('eyebrow').textContent = ch.part + '  /  ' + ch.year;
    byId('chapterTitle').textContent = ch.title;
    byId('location').textContent = ch.place;
    byId('perspective').textContent = state.chapter === 6 ? 'ELIZABETH STUART' : 'HENRY STUART  ·  AGE ' + ch.age;
    byId('objective').textContent = ch.goal;
    byId('intro').textContent = ch.intro;
    const completed = {
        trunk: 'packed',
        gunner: 'safe',
        council: 'relief',
        newton: 'paired',
        join: 'heardJoin',
        trace: 'traced',
        rib: 'timber',
        cue: 'cues',
        notice: 'named',
        old: 'old',
        chair: 'chair',
        charles: 'lastBoat'
    };
    const nav = byId('stations');
    nav.replaceChildren();
    ch.spots.forEach((s, i)=>{
        const b = document.createElement('button'), m = document.createElement('span');
        m.textContent = state.flags[completed[s.id]] ? '✓' : String.fromCharCode(65 + i);
        b.append(m, document.createTextNode(s.label));
        b.onclick = ()=>walkToSpot(s, true);
        nav.append(b);
    });
}
let hero = {
    x: 6,
    y: 9
}, heading = 2, phase = 0, path = [], pending = null, hover = null, moving = false;
function iso(x, y) {
    return {
        x: 320 + 22 * (x - y),
        y: 113 + 10 * (x + y)
    };
}
function unproject(x, y) {
    return {
        x: ((x - 320) / 22 + (y - 113) / 10) / 2,
        y: ((y - 113) / 10 - (x - 320) / 22) / 2
    };
}
const dist = (a, b)=>Math.hypot(a.x - b.x, a.y - b.y);
function enterRoom() {
    hero = {
        x: 6,
        y: 9.7
    };
    heading = -Math.PI / 2;
    phase = 0;
    path = [];
    hover = null;
    pending = null;
    held.clear();
    moving = false;
    sceneLayer = document.createElement('canvas');
    sceneLayer.width = 640;
    sceneLayer.height = 386;
    drawScenery(sceneLayer.getContext('2d'), theChapter().scene);
    updateHUD();
    window.scrollTo(0, 0);
}
const bound = (v)=>Math.min(11.6, Math.max(.45, v));
function openFloor(x, y) {
    return x >= .45 && y >= .45 && x <= 11.65 && y <= 11.65 && !theChapter().spots.some((s)=>Math.hypot(x - s.x, y - s.y) < (furniture.has(s.role) ? .77 : .54));
}
function planRoute(goal) {
    const node = (p)=>[
            Math.max(1, Math.min(23, Math.round(p.x * 2))),
            Math.max(1, Math.min(23, Math.round(p.y * 2)))
        ];
    const [sx, sy] = node(hero), [gx, gy] = node(goal), start = sx * 25 + sy;
    const queue = [
        start
    ], prev = new Map([
        [
            start,
            -1
        ]
    ]);
    let best = start, score = Infinity;
    for(let k = 0; k < queue.length; k++){
        const cur = queue[k], x = Math.floor(cur / 25), y = cur % 25, v = (x - gx) ** 2 + (y - gy) ** 2;
        if (v < score) {
            score = v;
            best = cur;
        }
        if (v === 0) break;
        for (const [dx, dy] of [
            [
                1,
                0
            ],
            [
                -1,
                0
            ],
            [
                0,
                1
            ],
            [
                0,
                -1
            ],
            [
                1,
                1
            ],
            [
                1,
                -1
            ],
            [
                -1,
                1
            ],
            [
                -1,
                -1
            ]
        ]){
            const nx = x + dx, ny = y + dy, key = nx * 25 + ny;
            if (nx < 1 || ny < 1 || nx > 23 || ny > 23 || prev.has(key) || !openFloor(nx / 2, ny / 2)) continue;
            if (dx && dy && (!openFloor(nx / 2, y / 2) || !openFloor(x / 2, ny / 2))) continue;
            prev.set(key, cur);
            queue.push(key);
        }
    }
    const route = [];
    for(let n = best; n !== start && n !== -1; n = prev.get(n) ?? -1)route.push({
        x: Math.floor(n / 25) / 2,
        y: n % 25 / 2
    });
    return route.reverse();
}
function walkToSpot(s, immediate = false) {
    wake();
    held.clear();
    pending = s;
    const options = [];
    for(let i = 0; i < 12; i++){
        const a = i * Math.PI / 6, p = {
            x: s.x + Math.cos(a) * 1.13,
            y: s.y + Math.sin(a) * 1.13
        };
        if (openFloor(p.x, p.y)) options.push(p);
    }
    options.sort((a, b)=>dist(hero, a) - dist(hero, b));
    path = dist(hero, s) < 1.65 ? [] : planRoute(options[0] || s);
    if (immediate && path.length) {
        hero = {
            ...path[path.length - 1]
        };
        path = [];
    }
    if (!path.length) arrive();
}
function arrive() {
    if (!pending) return;
    const s = pending;
    pending = null;
    if (dist(hero, s) > 1.9) return;
    heading = Math.atan2(s.y - hero.y, s.x - hero.x);
    interact(s.id);
}
function nearest() {
    return theChapter().spots.reduce((best, s)=>dist(hero, s) < 1.9 && (!best || dist(hero, s) < dist(hero, best)) ? s : best, null);
}
function screenPos(e) {
    const rect = world.getBoundingClientRect(), scale = Math.min(rect.width / 640, rect.height / 386);
    return {
        x: (e.clientX - rect.left - (rect.width - 640 * scale) / 2) / scale,
        y: (e.clientY - rect.top - (rect.height - 386 * scale) / 2) / scale
    };
}
function rise(s) {
    return furniture.has(s.role) ? 31 : 50;
}
function hit(p) {
    let best = null, v = 26;
    for (const s of theChapter().spots){
        const a = iso(s.x, s.y), k = Math.min(Math.hypot(a.x - p.x, a.y - rise(s) - p.y), Math.hypot(a.x - p.x, a.y - rise(s) / 2 - p.y));
        if (k < v) {
            v = k;
            best = s;
        }
    }
    return best;
}
world.onpointermove = (e)=>{
    hover = hit(screenPos(e));
};
world.onpointerleave = ()=>hover = null;
world.onpointerdown = (e)=>{
    wake();
    const p = screenPos(e), s = hit(p);
    if (s) {
        walkToSpot(s);
        return;
    }
    const dest = unproject(p.x, p.y);
    if (dest.x < 0 || dest.x > 12 || dest.y < 0 || dest.y > 12) return;
    pending = null;
    path = planRoute({
        x: bound(dest.x),
        y: bound(dest.y)
    });
};
const movement = new Set([
    'w',
    'a',
    's',
    'd',
    'arrowup',
    'arrowdown',
    'arrowleft',
    'arrowright'
]);
window.addEventListener('keydown', (e)=>{
    if (!inGame || dialog.open || e.altKey || e.metaKey || e.ctrlKey) return;
    const k = e.key.toLowerCase();
    if (movement.has(k)) {
        e.preventDefault();
        held.add(k);
        path = [];
        pending = null;
    } else if (k === 'j') {
        e.preventDefault();
        journal();
    } else if ((k === 'e' || k === ' ') && !e.repeat && !(k === ' ' && document.activeElement?.tagName === 'BUTTON')) {
        e.preventDefault();
        const s = nearest();
        if (s) walkToSpot(s);
    }
});
window.addEventListener('keyup', (e)=>held.delete(e.key.toLowerCase()));
window.addEventListener('blur', ()=>held.clear());
function update(dt) {
    if (dialog.open) {
        moving = false;
        return;
    }
    const pressed = (k)=>held.has(k) ? 1 : 0;
    const ix = Math.max(pressed('arrowright'), pressed('d')) - Math.max(pressed('arrowleft'), pressed('a')), iy = Math.max(pressed('arrowdown'), pressed('s')) - Math.max(pressed('arrowup'), pressed('w'));
    let dx = 0, dy = 0;
    if (ix || iy) {
        dx = ix + iy;
        dy = iy - ix;
    } else if (path.length) {
        const target = path[0], len = dist(target, hero);
        if (len < .03) {
            hero = {
                ...target
            };
            path.shift();
            if (!path.length) arrive();
            moving = false;
            return;
        }
        dx = target.x - hero.x;
        dy = target.y - hero.y;
    }
    const len = Math.hypot(dx, dy);
    moving = len > .001;
    if (!moving) return;
    const step = Math.min(dt * (ix || iy ? 4.25 : 6.2), ix || iy ? 10 : len);
    const nx = bound(hero.x + dx / len * step), ny = bound(hero.y + dy / len * step);
    if (!ix && !iy || openFloor(nx, ny)) {
        hero = {
            x: nx,
            y: ny
        };
    } else if (openFloor(nx, hero.y)) hero.x = nx;
    else if (openFloor(hero.x, ny)) hero.y = ny;
    else moving = false;
    heading = Math.atan2(dy, dx);
    phase += dt * 12;
}
function render(now) {
    ctx.clearRect(0, 0, 640, 386);
    ctx.drawImage(sceneLayer, 0, 0);
    const ch = theChapter();
    const people = [];
    ch.spots.forEach((s, i)=>{
        const p = iso(s.x, s.y);
        if (s.prop) {
            const q = iso(s.x - .75, s.y - .65);
            people.push({
                depth: s.x + s.y - 1.4,
                draw: ()=>drawFurniture(ctx, q.x, q.y, s.prop)
            });
        }
        people.push({
            depth: s.x + s.y,
            draw: ()=>furniture.has(s.role) ? drawFurniture(ctx, p.x, p.y, s.role) : drawFigure(ctx, p.x, p.y, s.role, Math.PI * (.15 + i * .18), 0, s.role === 'elizabeth' && state.chapter === 0 ? 7 : 34)
        });
    });
    const p = iso(hero.x, hero.y);
    people.push({
        depth: hero.x + hero.y,
        draw: ()=>{
            ctx.strokeStyle = '#ddbd79';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y + 1, 9, 3.5, 0, 0, Math.PI * 2);
            ctx.stroke();
            drawFigure(ctx, p.x, p.y, state.chapter === 6 ? 'elizabeth' : 'henry', heading, moving ? phase : 0, ch.age);
        }
    });
    people.sort((a, b)=>a.depth - b.depth).forEach((o)=>o.draw());
    const focus = hover || pending || nearest();
    ch.spots.forEach((s, i)=>{
        const p = iso(s.x, s.y), x = p.x, y = p.y - rise(s);
        ctx.fillStyle = s === focus ? '#eed195' : '#292e25';
        ctx.strokeStyle = '#ccae71';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y - 7);
        ctx.lineTo(x + 8, y);
        ctx.lineTo(x, y + 7);
        ctx.lineTo(x - 8, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = s === focus ? '#24271c' : '#f2daab';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(String.fromCharCode(65 + i), x, y + 3);
    });
    if (focus) {
        const p = iso(focus.x, focus.y);
        const x = p.x, y = p.y - rise(focus) - 19;
        ctx.font = '11px Georgia';
        const w = ctx.measureText(focus.label).width + 12;
        ctx.fillStyle = '#18211eee';
        ctx.fillRect(x - w / 2, y - 8, w, 15);
        ctx.fillStyle = '#f3e7c9';
        ctx.fillText(focus.label, x, y + 3);
    }
    for(let i = 0; i < 12; i++){
        const x = 110 + (i * 67 + now * (.002 + i * .0001)) % 405, y = 113 + (i * 17 + Math.sin(now * .0006 + i) * 4) % 92;
        ctx.fillStyle = 'rgba(244,215,147,.29)';
        ctx.fillRect(x, y, 1, 1);
    }
}
let last = 0, lastMusic = 0, notes = 0;
function frame(now) {
    const dt = Math.min(.18, (now - last) / 1000);
    last = now;
    if (inGame && !document.hidden) {
        if (!dialog.open) {
            const steps = Math.max(1, Math.ceil(dt / .035));
            for(let n = 0; n < steps; n++)update(dt / steps);
            render(now);
        }
        if (enabled && now - lastMusic > 4400) {
            const melody = state.chapter === 6 ? [
                196,
                233,
                220,
                174
            ] : [
                196,
                294,
                247,
                220,
                330,
                247
            ];
            tone(melody[notes++ % melody.length], 1.45, .017, 'triangle');
            lastMusic = now;
        }
    }
    requestAnimationFrame(frame);
}
updateCover();
soundLabels();
requestAnimationFrame(frame);

})();
