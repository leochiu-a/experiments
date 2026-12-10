
      // The proof settings a reader last chose, applied before the first paint.
      (function () {
        var root = document.documentElement;
        try {
          var saved = JSON.parse(localStorage.getItem('fold-proof') || '{}');
          var query = new URLSearchParams(location.search);
          ['edition', 'motion'].forEach(function (key) {
            var value = query.get(key) || saved[key];
            if (value && /^[a-z]+$/.test(value)) root.setAttribute('data-' + key, value);
          });
          if (saved.lattice) root.setAttribute('data-lattice', '');
          if (saved.pitch) root.style.setProperty('--dot-pitch', String(Number(saved.pitch) || 6));
          if (saved.turn) root.style.setProperty('--t-turn', (Number(saved.turn) || 1300) + 'ms');
          if (saved.turnStyle === 'line') root.setAttribute('data-turn-style', 'line');
          // The Review menu is off the page. `?review` brings it back and it stays on this device;
          // `?review=off` puts it away again.
          var review = query.has('review') ? query.get('review') !== 'off' : !!saved.review;
          if (query.has('review')) {
            saved.review = review;
            localStorage.setItem('fold-proof', JSON.stringify(saved));
          }
          if (review) root.setAttribute('data-review', '');
        } catch (error) {}
        // Every page is come to at its top: by a link, by Back or Forward, or by loading it again. A
        // browser would otherwise put the reader back where they last were on it, which is the foot
        // of the page if they had read it, and the press cannot run on to the middle of a page.
        try {
          history.scrollRestoration = 'manual';
        } catch (error) {}
        // A page first loaded opens on the press run (press.ts). The page is covered until the press is drawn.
        try {
          var still = matchMedia('(prefers-reduced-motion: reduce)').matches || root.getAttribute('data-motion') === 'off';
          var again = /[?&](intro|at)\b/.test(location.search);
          if (!root.hasAttribute('data-no-opening') && !still && (again || window.scrollY <= 4)) {
            root.setAttribute('data-press', '');
            // The page is not to be scrolled until the press has run (Ross, 17 November). It is held
            // from here, before the page's script is in, since a scroll in that time lost the
            // opening altogether. The script lets it go (opening.ts). So does the clock, if the
            // script never comes.
            root.setAttribute('data-hold', '');
            setTimeout(function () {
              root.removeAttribute('data-hold');
            }, 9000);
            // The bar at the foot waits below the screen for its type (global.css). It does not wait for ever.
            setTimeout(function () {
              root.setAttribute('data-bar', '');
            }, 8000);
          }
        } catch (error) {}
      })();
    
/* ---- */
["A broadsheet goes on sale folded across the middle, and only the top half of its front page shows on the stand. Editors have noticed. The story they most want read now goes on that half, above the fold. A search of newspaper archives found the phrase in print no earlier than 1941.","The lower half is seen only by those who pay. It carries what can wait until the paper is open. This story is an example. A page of The New York Times is 22 inches long. The fold leaves 11 of them to sell the paper.","The phrase has outlived the newsstand. Web designers use it for whatever a visitor sees before scrolling. In 2018 the usability firm Nielsen Norman Group found readers spending 57% of their viewing time above the fold. A screen has no fold. This one has been given one.","William Bullock has built a press that does not take its paper by the sheet. It is fed from one continuous roll, which printers call a web, and it prints both sides as the paper passes. Knives on the cylinders cut the sheets off afterwards. Mr Bullock was granted a patent on 14 April 1863 for feeding paper “from a continuous roll or web”.","The inventor did not see what followed. On 3 April 1867 his leg was injured in a press he was setting up for the Public Ledger in this city. He died on 12 April, during the operation to remove it. The web kept running. A newspaper press now delivers 110,000 copies an hour.","A second web arrived in 1990. Tim Berners-Lee, writing the code for a system he had first called Mesh, named it the World Wide Web. His reason was mathematical: pages joined by links form a graph, or web. He did not have paper in mind. This newspaper is printed on both.","Computers were taught the same habit. In 1969 three men at IBM, Charles Goldfarb, Edward Mosher and Raymond Lorie, made a language that kept what a document says apart from how it is to look. They gave it their initials: GML.","A compositor who wants more room between two lines of type puts a strip of metal between them. The strip is called a lead, and the word is said as the metal is. Type with leads between its lines is leaded. Type with none is set solid.","A printer would count it differently. Twelve-point type with three points of lead makes fifteen points from line to line, and the leading is the three. No lead was used in the setting of this story. The strips on the desk below are drawn.","Larry Tesler and Tim Mott have finished an editor in which text is moved in two steps. The first is called cut and the second paste. The words are not new. Before computers, Mr Tesler says, cut and paste was publishing jargon, and he knows the work. From 1968 to 1970 he pasted up a catalogue with blades and glue.","The commands have travelled. At Apple, for the Lisa of 1983, Mr Tesler chose the keys himself. Cut went on X, because X was a standard mark of deletion, with C and V beside it and Z for undo. Mr Tesler died in February 2020, aged 74. The scissors were unavailable for comment."]
/* ---- */
[{"path":"/","name":"Fold","page":1},{"path":"/web/","name":"Web","page":2},{"path":"/markup/","name":"Markup","page":3},{"path":"/leading/","name":"Leading","page":4},{"path":"/cut-and-paste/","name":"Cut and paste","page":5}]
/* ---- */
["/","/web/","/markup/","/leading/","/cut-and-paste/","/puzzles/","/colophon/"]
/* ---- */
