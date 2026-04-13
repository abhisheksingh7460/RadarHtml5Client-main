/*jshint unused:false*/
export function hashAsMap(hash) {
  if (!isDefined(hash)) {
    hash = window.location.hash.substring(1);
  }
  if (hash.length === 0) {
    return null;
  }
  let map = {};
  let parameters = hash.split('&');
  let count = parameters.length, i = 0;
  for (; i < count; i++) {
    let parameter = parameters[i].split('=');
    if (parameter.length == 2) {
      let key = parameter[0];
      if (typeof map[key] === 'undefined') {
        map[key] = decodeURIComponent(parameter[1]);
      } else {
        let values = map[key];
        if (Object.prototype.toString.call(values) !== '[object Array]') {
          values = [values];
        }
        values.push(parameter[1]);
        map[key] = values;
      }
    } else {
      map[parameter[0]] = true;
    }
  }
  return map;
}

export function setHash(parameters, replace) {
  let paramsString = mapAsHash(parameters);
  if (replace) {
    history.replaceState('', '', paramsString);
  } else {
    window.location.hash = paramsString;
  }
}

export function mapAsHash(parameters) {
  if ((typeof parameters === 'undefined') || parameters === null) {
    return '#';
  }
  let paramsString = Object.keys(parameters)
    .filter(key => typeof parameters[key] !== 'undefined')
    .map(key => {
    let value = parameters[key];
    if (Object.prototype.toString.call(value) === '[object Array]') {
      return value.map(item => {
        return key + '=' + encodeURIComponent(item);
      }).join('&');
    } else if (value === true) {
      return key;
    } else {
      return key + '=' + encodeURIComponent(value); // not encoding key because we control it
    }
  }).join('&');
  return '#' + paramsString;
}

export function isDefined(obj) {
  return ((typeof obj !== 'undefined') && (obj !== null));
}

export function getAuthHeaders() {
  const username = sessionStorage.getItem('radarUsername');
  const password = sessionStorage.getItem('radarPassword');
  const headers = {};
  if (username && password) {
    headers['Authorization'] = 'Basic ' + window.btoa(username + ':' + password);
  }
  return headers;
}

export function request(method, url, options = {}) {
  const { signal, params, body, headers } = options;

  if (isDefined(params)) {
    let urlParams = new URLSearchParams();
    Object.keys(params).forEach(key => {
      let value = params[key];
      if (Array.isArray(value)) {
        value.forEach(item => urlParams.append(key, item));
      } else {
        urlParams.append(key, value);
      }
    });
    const connector = url.indexOf('?') === -1 ? '?' : '&';
    url = url + connector + urlParams.toString();
  }

  const fetchOptions = {
    method,
    credentials: 'same-origin',
    headers: headers || {},
    signal: signal
  };

  if (isDefined(body)) {
    fetchOptions.body = (typeof body === 'string') ? body : JSON.stringify(body);
  }

  return fetch(url, fetchOptions).then(res => {
    if (res.ok) return res;
    return Promise.reject({ status: res.status, statusText: res.statusText, text: res.text(), response: res });
  });
}

export function requestJson(method, url, options = {}) {
  if (!options.headers) {
    options.headers = {};
  }
  if (!options.headers['Accept']) {
    options.headers['Accept'] = 'application/json';
  }
  return request(method, url, options).then(res => {
    if (res.status === 204) return null;
    return res.json();
  });
}

export function getJson(url, options = {}) {
  // Support old signature if headers is passed as second or fifth argument (to avoid breakage while refactoring)
  // Old sig: (url, signal, params, body, headers)
  // Actually, I'll just commit to the new options-based signature and update all callers.
  return requestJson('GET', url, options);
}


export function clearElement(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

export function hide(element) {
  element.style.display = 'none';
}

export function unhide(element) {
  element.style.display = '';
}

export function $(selector, parentElement) {
  parentElement = parentElement || document;
  return parentElement.querySelector(selector);
}

export function $all(selector, parentElement) {
  parentElement = parentElement || document;
  return parentElement.querySelectorAll(selector);
}

export function $create(tag, className) {
  var el = document.createElement(tag);
  if (typeof className !== 'undefined') {
    el.className = className;
  }
  return el;
}

export function formattedNumberWithFixedDec(num, decimalPlaces) {
  return num.toFixed(decimalPlaces).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,');
}

export function formattedNumber(num) {
  if (Number(num) === 0) {
    return 0;
  }
  var parts = num.toString().replace(/^[0]+/g, "").split('.');
  parts[0] = parts[0].replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,');
  return parts.join('.');
}

export function showWaiting(show, parentElement) {
  let parent = parentElement;
  if (!parent) {
    parent = document.body;
  }
  if (show) {
    let waitWidget = $create('div', 'loading');
    waitWidget.innerHTML = `
      <div class='spinner'>
        <svg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink'>
          <circle cx='50' cy='50' r='45'/>
        </svg>
      </div>`;
      parent.appendChild(waitWidget);
  } else {
    let waitWidget = $('.loading', parent);
    parent.removeChild(waitWidget);
  }
}

export function alert(msg, onAcknowledge, parentElement) {
  let parent = parentElement;
  if (!parent) {
    parent = document.body;
  }
  let alertWindow = $('div.alertWindow', parent);
  if (alertWindow) {
    parent.removeChild(alertWindow);
  }
  alertWindow = $create('div', 'alertWindow');
  alertWindow.innerHTML = `<div class='container'><div class='message'>${msg}</div><div class='buttonContainer'><button class='acknowledge'>OK</button></div></div>`;
  parent.appendChild(alertWindow);
  let acknowledgeButton = $('button.acknowledge', alertWindow);
  acknowledgeButton.addEventListener('click', event => {
    if (onAcknowledge) {
      onAcknowledge();
    }
    parent.removeChild(alertWindow);
  });
}

export function confirm(msg, onConfirm, onCancel, buttons, parentElement, className, options) {
  let parent = parentElement;
  if (!parent) {
    parent = document.body;
  }
  let confirmWindow = $('div.confirmWindow', parent);
  if (confirmWindow) {
    parent.removeChild(confirmWindow);
  }
  if (!isDefined(buttons)) {
    buttons = {};
  }
  if (!isDefined(buttons.confirm)) {
    buttons.confirm = 'Proceed';
  }
  if (!isDefined(buttons.cancel)) {
    buttons.cancel = 'Cancel';
  }
  if (!isDefined(options)) {
    options = {};
  }
  let scrollPositionY = window.pageYOffset;
  confirmWindow = $create('div', 'confirmWindow');
  if (className) {
    confirmWindow.classList.add(className);
  }
  confirmWindow.innerHTML = `<div class='container'><div class='message'>${msg}</div><div class='buttonsContainer'><button class='cancel'>${buttons.cancel}</button><button class='confirm'>${buttons.confirm}</button></div></div>`;
  let confirmButton = $('button.confirm', confirmWindow);
  confirmButton.addEventListener('click', event => {
    if (onConfirm) {
      onConfirm();
    }
    parent.removeChild(confirmWindow);
    if (options.hideDocumentOverflow) {
      $('html').classList.remove('noscroll');
      window.scrollTo(0, scrollPositionY);
    }
  });
  let cancelButton = $('button.cancel', confirmWindow);
  cancelButton.addEventListener('click', event => {
    if (onCancel) {
      onCancel();
    }
    parent.removeChild(confirmWindow);
    if (options.hideDocumentOverflow) {
      $('html').classList.remove('noscroll');
      window.scrollTo(0, scrollPositionY);
    }
  });
  parent.appendChild(confirmWindow);
  if (options.hideDocumentOverflow) {
    $('html').style.setProperty('--scrollbar-thickness', scrollbarWidth() + 'px');
    $('html').classList.add('noscroll');
    if (document.documentElement.clientWidth < 601) {
      window.scrollTo(0,0); // otherwise causes tap target to shift in iOS!
    } else {
      window.scrollTo(0, scrollPositionY);
    }
  }
}

/**
 * options.closeable = true to add a close button
 * options.stealFocus = true to focus on the content inside popup
 * options.onHide function will get called when popup gets dismissed; function will be called with popup itself as argument
 */
export function showPopup(contentElement, options) {
  const POS_HINT_APPLIED = 'positionHintApplied';
  let popupContainer = document.body;
  if (!isDefined(options)) {
    options = {};
  }
  if (!isDefined(options.stackOnHistory)) {
    options.stackOnHistory = true;
  }
  if (!isDefined(options.hideDocumentOverflow)) {
    options.hideDocumentOverflow = true;
  }
  let popup = $('.popup', popupContainer);
  let glass = $('.glass', popupContainer);
  if (!glass) {
    glass = $create('div', 'glass');
    popupContainer.appendChild(glass);
    if (!glass.clickEventListenerAdded) {
      glass.addEventListener('click', event => hidePopup());
      glass.clickEventListenerAdded = true;
    }
  }
  if (!popup) {
    popup = $create('div', 'popup');
    popupContainer.appendChild(popup);
  }
  clearElement(popup);
  if (options.closeable) {
    let closeEl = $create('div', 'closePopup');
    closeEl.innerHTML = '&times';
    closeEl.addEventListener('click', event => hidePopup());
    popup.appendChild(closeEl);
  }
  popup.appendChild(contentElement);
  let keyDownListener = event => {
    if (options.stealFocus) {
      event.stopPropagation();
    }
    if (event.keyCode === 27) {
      hidePopup();
    }
  };
  let hideDelegate = event => {
    let oldUrl = new URL(event.oldURL);
    let newUrl = new URL(event.newURL);
    let oldParams = hashAsMap(oldUrl.hash);
    let newParams = hashAsMap(newUrl.hash);
    if (oldParams === null) {
      oldParams = {};
    }
    if (newParams === null) {
      newParams = {};
    }
    if (paramsAreEqual(oldParams, newParams, ['popup']) && newParams.popup) {
      return;
    }
    hidePopup();
  };
  let resizeDelegate = null;
  let scrollPositionY = window.pageYOffset;
  popup.hideDelegate = () => {
    if (options.stackOnHistory) {
      let params = hashAsMap();
      if (isDefined(params) && params.popup) {
        history.back();
      }
    }
    if (options.curtailDocumentHeight) {
      $('html').classList.remove('curtailHeight');
    }
    if (options.hideDocumentOverflow) {
      $('html').classList.remove('noscroll');
      window.scrollTo(0, scrollPositionY);
    }
    document.removeEventListener('keydown', keyDownListener);
    window.removeEventListener('hashchange', hideDelegate);
    if (resizeDelegate !== null) {
      window.removeEventListener('resize', resizeDelegate)
    }
    if (options.onHide) {
      options.onHide(popup);
    }
    if (isDefined(options.popupClassName)) {
      popup.classList.remove(options.popupClassName);
    }
    if (isDefined(options.glassClassName)) {
      glass.classList.remove(options.glassClassName);
    }
    popup.style.top = '';
    popup.style.left = '';
    glass.classList.remove(POS_HINT_APPLIED);
    popup.classList.remove(POS_HINT_APPLIED);
  };
  document.addEventListener('keydown', keyDownListener);
  if (options.stackOnHistory) {
    let params = hashAsMap();
    if (!isDefined(params)) {
      params = {};
    }
    params.popup = true;
    setHash(params);
  }
  debounce(() => window.addEventListener('hashchange', hideDelegate))();
  if (isDefined(options.glassClassName)) {
    glass.classList.add(options.glassClassName);
  }
  if (isDefined(options.popupClassName)) {
    popup.classList.add(options.popupClassName);
  }
  if (options.curtailDocumentHeight) {
    $('html').classList.add('curtailHeight');
  }
  if (options.hideDocumentOverflow) {
    $('html').style.setProperty('--scrollbar-thickness', scrollbarWidth() + 'px');
    $('html').classList.add('noscroll');
    if (document.documentElement.clientWidth < 601) {
      window.scrollTo(0,0); // otherwise causes tap target to shift in iOS!
    } else {
      window.scrollTo(0, scrollPositionY);
    }
  }
  unhide(glass);
  if (isDefined(options.positionHint)) {
    popup.style.visibility = 'hidden';
  }
  unhide(popup);
  if (isDefined(options.positionHint)) {
    popup.style.width = '0';
    popup.style.width = '';
    resizeDelegate = resizeEvent => {
      let popupWidth = popup.offsetWidth;
      let popupHeight = popup.offsetHeight;
      let left = options.positionHint.left(popupWidth);
      let top = options.positionHint.top(popupHeight);
      if ((top > 0) && ((top + popupHeight) < window.innerHeight) && (left > 0) && ((left + popupWidth) < window.innerWidth)) {
        popup.style.top = top + 'px';
        popup.style.left = left + 'px';
        popup.classList.add(POS_HINT_APPLIED);
        contentElement.classList.add(POS_HINT_APPLIED);
        glass.classList.add(POS_HINT_APPLIED);
      } else {
        popup.style.top = '';
        popup.style.left = '';
        popup.classList.remove(POS_HINT_APPLIED);
        contentElement.classList.remove(POS_HINT_APPLIED);
        glass.classList.remove(POS_HINT_APPLIED);
      }
    }
    window.addEventListener('resize', resizeDelegate);
    resizeDelegate();
    popup.style.visibility = '';
  }
  if (options.reveal) {
    contentElement.classList.add('revealStart');
    debounce(() => {
      contentElement.classList.remove('revealStart');
    })();
  }
  contentElement.scrollTop = 0;
  if (options.stealFocus) {
    if (options.focusableElement) {
      options.focusableElement.focus();
    } else {
      contentElement.focus();
    }
  }
  if (options.onShow) {
    debounce(options.onShow)();
  }
  return popup;
}

export function hidePopup() {
  let glass = $('.glass');
  if (glass) {
    hide(glass);
  }
  let popup = $('.popup');
  if (popup) {
    hide(popup);
    popup.hideDelegate();
  }
}

export function clearPopupStateFromUrl() {
  let params = hashAsMap();
  if (params && params.popup) {
    let popup = $('.popup');
    if (!popup || popup.style.display === 'none') {
      delete params['popup'];
      setHash(params, true);
    }
  }
}

export function scrollbarWidth() {
  let outer = $create('div');
  outer.style.visibility = 'hidden';
  outer.style.overflow = 'scroll';
  document.body.appendChild(outer);
  let inner = $create('div');
  outer.appendChild(inner);
  let scrollbarWidth = (outer.offsetWidth - inner.offsetWidth);
  document.body.removeChild(outer);
  return scrollbarWidth;
}

// this is a too-simple equals check. It will only check if params1 is contained in params2. It will ignore keys in keysToIgnore.
export function paramsAreEqual(params1, params2, keysToIgnore) {
  let ignoredKeysSet;
  if (Array.isArray(keysToIgnore)) {
    ignoredKeysSet = new Set(keysToIgnore);
  } else if (typeof keysToIgnore !== 'undefined' && keysToIgnore !== null) {
    ignoredKeysSet = new Set([keysToIgnore]);
  } else {
    ignoredKeysSet = new Set();
  }
  let keys = new Set(Object.keys(params1));
  Object.keys(params2).forEach(key => keys.add(key));
  keys = Array.from(keys);

  return keys.every(key => {
    if (ignoredKeysSet.has(key)) {
      return true;
    };
    let value = params1[key];
    let value2 = params2[key];
    if (Array.isArray(value)) {
      if (!Array.isArray(value2)) {
        return false;
      }
      if (!arraysAreEqual(value, value2)) {
        return false;
      }
    } else {
      if (value !== value2) {
        return false;
      }
    }
    return true;
  });
}

export function arraysAreEqual(array1, array2) {
  if (array1.length !== array2.length) {
    return false;
  }
  let set1 = new Set(array1);
  let set2 = new Set(array2);
  for (let item of set1) {
    if (!set2.has(item)) {
      return false;
    }
  }
  return true;
}

export function validateNumber(input, mustBeWhole, range) {
  let number = Number.parseFloat(input);
  if (Number.isNaN(number)) {
    throw 'Not a number';
  }
  if (mustBeWhole) {
    if (number % 1 != 0) {
      throw 'Not a whole number';
    }
  }
  if (range) {
    let min = range.min;
    if (typeof min !== 'undefined') {
      if (number < min) {
        throw 'Not in range; too small';
      }
    }
    let max = range.max;
    if (typeof max !== 'undefined') {
      if (number > max) {
        throw 'Not in range; too large';
      }
    }
  }
}

// Credit David Walsh (https://davidwalsh.name/javascript-debounce-function)
//
//Returns a function, that, as long as it continues to be invoked, will not
//be triggered. The function will be called after it stops being called for
//N milliseconds. If `immediate` is passed, trigger the function on the
//leading edge, instead of the trailing.
export const debounce = (func, wait, immediate) => {
  let timeout;
  return function () {
    let context = this, args = arguments;
    let later = function () {
      timeout = null;
      if (!immediate) func.apply(context, args);
    };
    let callNow = immediate && !timeout;
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    if (callNow) func.apply(context, args);
  };
}

export function loadScript(src, defer) {
  return new Promise((resolve, reject) => {
    if ($('script[src="' + src + '"', $('head'))) {
      resolve(true);
      return;
    }
    let script = document.createElement("script")
    script.type = "text/javascript";
    script.src = src;
    if (defer) {
      script.defer = true;
    }
    document.getElementsByTagName("head")[0].appendChild(script);
    script.addEventListener('load', () => {
      resolve(false);
    });
    script.addEventListener('error', () => {
      reject(new Error('Error loading ' + src));
    });
  });
}

export function loadScripts(sources) {
  return Promise.all(sources.map(loadScript));
}

// Shamelessly copied from (and thanks to @bjornd) https://stackoverflow.com/questions/6234773/can-i-escape-html-special-chars-in-javascript
// also verified logic with GWT's SafeHtmlUtils
export function escapeHtml(unsafe) {
  if (typeof unsafe === 'undefined' || unsafe == null) {
    return '';
  }
  return unsafe
       .replace(/&/g, "&amp;")
       .replace(/</g, "&lt;")
       .replace(/>/g, "&gt;")
       .replace(/"/g, "&quot;")
       .replace(/'/g, "&#039;");
}

// following are TechAssist specific utils not fit for copying into other projects

export function currentMileage(subscriptionMetadata, isTestRide) {
  let data = subscriptionMetadata; // shorter var
  if (typeof data.vehicleMileage !== 'undefined') {
    let weeklyMileage = data.weeklyMileage;
    if (typeof weeklyMileage === 'undefined') {
      if (isTestRide) {
        return Number(data.vehicleMileage);
      }
    } else {
      let weeksSinceMileageUpdate = (Date.now() - data.vehicleMileageUpdatedOn) / (7 * 24 * 60 * 60 * 1000);
      weeksSinceMileageUpdate = Math.floor(weeksSinceMileageUpdate);
      let milesDriven = Math.round(Number(weeklyMileage) * weeksSinceMileageUpdate);
      return Number(data.vehicleMileage) + milesDriven;
    }
  }
}

export function mileageExtrapolatedOverYears(yearCount, subscriptionMetadata, isTestRide) {
  let numberOfWeeks = yearCount * 52.1429;
  return mileageExtrapolatedOverWeeks(numberOfWeeks, subscriptionMetadata, isTestRide);
}

export function mileageExtrapolatedOverWeeks(weekCount, subscriptionMetadata, isTestRide) {
  let data = subscriptionMetadata; // shorter var
  let currentMiles = currentMileage(data, isTestRide);
  if (typeof currentMiles !== 'undefined') {
    let weeklyMileage = data.weeklyMileage;
    if (typeof weeklyMileage === 'undefined' && isTestRide) {
      weeklyMileage = 200;
    }
    return currentMiles + Math.round(Number(weeklyMileage) * weekCount);
  }
}
