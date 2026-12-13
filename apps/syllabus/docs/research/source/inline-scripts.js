// /

      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      window.scrollTo(0, 0);
    

// /

      window.dataLayer = window.dataLayer || [];
      function gtag() { dataLayer.push(arguments); }
      gtag('js', new Date());
      gtag('config', 'G-C7819HM3SM');
    

// /no-such-page/

    window.languages = {
        'en': {
            '.message_0': 'The requested resource was not found on the server',
            'title': '404 Not Found',
            '.message_2': 'Not Found'
        },
        'pl': {
            '.message_0': 'Żądany zasób nie został znaleziony na serwerze',
            'title': '404 Nie znaleziono',
            '.message_2': 'Nie znaleziono'
        },
        'de': {
            '.message_0': 'Die angeforderte Ressource wurde auf dem Server nicht gefunden',
            'title': '404 Nicht gefunden',
            '.message_2': 'Nicht gefunden'
        },
        'uk': {
            '.message_0': 'Запитуваний ресурс не знайдено на сервері',
            'title': '404 Не знайдено',
            '.message_2': 'Не знайдено'
        },
        'cn': {
            '.message_0': '服务器上未找到请求的资源',
            'title': '404 未找到',
            '.message_2': '未找到'
        },
        'ru': {
            '.message_0': 'Запрошенный ресурс не найден на сервере',
            'title': '404 Не найден',
            '.message_2': 'Не найден'
        }
    };

	function display(){
		let default_lang = 'en',
			browser_lang = window.navigator.language || navigator.userLanguage,
			lang = '';

		browser_lang = browser_lang.slice(0, 2).toLowerCase();

		if( window.languages.hasOwnProperty(browser_lang) ){
			lang = browser_lang;
		}else{
			lang = default_lang;
		}

		for (let key in window.languages[lang]){
			if(undefined !== document.querySelector(key)){
				document.querySelector(key).innerHTML = window.languages[lang][key];
			}
		}

		return false;
	}

	document.addEventListener("DOMContentLoaded", display);
