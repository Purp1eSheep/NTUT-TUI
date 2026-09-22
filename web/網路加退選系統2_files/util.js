//*****************************
//         共用Function          
//*****************************

/**
 * 取得某一session name的值
 * @param name:欲取得session的名稱
 * @returns:session value
 */
/*function getCookie(name){
	alert("cookie=" + document.cookie);
	if (document.cookie.length>0){
		var list = document.cookie.split('; ');
		var len = list.length;		            // cookie長度
		for (var i=0; i<len; i++ ){
			var sNameValue = list[i].split("=");   // 某一session 分開name, value         
			if (sNameValue[0] == name ){
				return sNameValue[1];
			}
		} 
	}
	return null;
}*/

/**
 * 設定Cookie
 * @param c_name :名稱
 */
function setCookie(name, value, exdays)
{
	var exdate=new Date();
	exdate.setDate(exdate.getDate() + exdays);
	var c_value=escape(value) + ((exdays==null) ? "" : "; expires="+exdate.toUTCString());
	document.cookie=name + "=" + c_value;
}

/**
 * 取得Cookie
 * @param c_name
 * @returns
 */
function getCookie(c_name){
	var i,x,y,ARRcookies=document.cookie.split(";");
	for (i=0;i<ARRcookies.length;i++){
	  x=ARRcookies[i].substr(0,ARRcookies[i].indexOf("="));
	  y=ARRcookies[i].substr(ARRcookies[i].indexOf("=")+1);
	  x=x.replace(/^\s+|\s+$/g,"");
	  if (x==c_name){
	    return unescape(y);
	  }
	}
}

/**
 * 用post方法開新視窗
 * @param url     :網址
 * @param winName :視窗名稱
 * @param keys    :Key[]
 * @param values  :Value[]
 * @param ht      :高度
 * @param wt      :寬度
 * @returns
 */
function openWindowWithPost(url, winName, keys, values, ht, wt) {
	var html = "";
	var scheduleWin = window.open("", winName, "height=" + ht + ", width=" + wt + ", scrollbars=yes, resizable=yes, status=yes");
	if (!scheduleWin) 
		return false;
	
	html += "<html><head></head><body><form id='formId' method='post' action='" + url + "'>";
	if (keys && values && (keys.length == values.length)){
		for (var i = 0; i < keys.length; i++)
			html += "<input type='hidden' name='" + keys[i] + "' value='" + values[i] + "'/>";
	}
	html += "</form><script type='text/javascript'>document.getElementById(\"formId\").submit();</script></body></html>";
	scheduleWin.document.write(html);
	return scheduleWin;
}

/**
 * 當使用者去點選科目類別名稱時所要顯示的警告訊息
 */
function warn(){
    alert('請將游標放置圖示上，即可顯示說明!');
}
