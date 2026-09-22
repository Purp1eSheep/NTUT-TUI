// CSS Diretory
cssDir = "styles/";

// Images Directory
imageDir = "images/";

// Include Style Sheet
//document.write('<link rel="stylesheet" type="text/css" href="' +cssDir+ 'styles.css">\n');

function JSWindow(title, oContent, x, y, id, width, popupColor){
	// define variables
	this.title = title;
	this.oContent = oContent;
	this.width = width;
	this.x = x;
	this.y = y;
	this.id = id;
	this.bgcolor = popupColor;
	
	// create the table window and define CSS properties
	this.oTable = document.createElement("table");
	this.oTable.id = "Window " + this.id;
	this.oTable.style.width = this.width + "px";
	this.oTable.style.border = "1px solid #EEE";
	this.oTable.style.boxShadow = "0 2px 5px 0 rgba(0, 0, 0, 0.3)";
	this.oTable.cellSpacing = 0;
	this.oTable.cellPadding = 2;
	this.oTable.border = 0;
	this.oTable.style.backgroundColor = "#FFFFFF";

	// determine the windows position when first open
	this.oTable.style.position = "absolute";
	this.oTable.style.left = this.x + "px";
	this.oTable.style.top = this.y + "px";

	// link from the table to the JSWindow object
	this.oTable.jsWindow = this;

	// if the table is clicked anywhere, show the table in front of other open windows
	this.oTable.onmousedown = JSWindow.prototype.onBringToFront;

	// append to document body
	document.body.appendChild(this.oTable);

	// add a row for the titlebar
	var oTR = this.oTable.insertRow(0);
	oTR.className = "JSWindowTitleStyle";
	
	// Title: add the title to the titlebar	
	oTD = oTR.insertCell(0);
	oTD.innerHTML = title;
	oTD.jsWindow = this;
	oTD.onmousedown = JSWindow.prototype.tdOnMouseDown;
	oTD.style.fontSize= "12pt";
	oTD.style.fontWeight= "bold";
	oTD.style.textAlign = "left";
	oTD.style.borderBottom = "1px solid #CCC";
	oTD.style.background = "url(" + imageDir + "titleBar.png) repeat-x 0 0";
	oTD.style.padding = "3px 10px";
	oTD.style.height = "30px";
	oTD.style.width = "100%";
	oTD.style.position = "relative";
	oTD.style.cursor = "move";

	// Close: add the close button to the titlebar
	var closeIcon = document.createElement("div");
	closeIcon.setAttribute("onClick", "closeWindow("+this.id+")");
	closeIcon.setAttribute("class", "popupBarCloseIcon");

	oTD.appendChild(closeIcon);

	// add a row for the window's content
	oTR = this.oTable.insertRow(1);
	
	this.oContentTD = oTR.insertCell(0);

	this.oContentTD.colSpan = 2;
 
	this.oContentTD.style.backgroundColor = this.bgcolor;
	this.oContentTD.className = "JSWindowContentStyle";
	this.oContentTD.style.padding = "10px";

	// use the content from the referenced div as the content for the window
	//this.oContentTD.innerHTML = document.all["divPopup"].innerHTML;
	this.oContentTD.innerHTML = document.getElementById("popupCont").innerHTML;
	document.getElementById("popupCont").innerHTML = "";
}

JSWindow.prototype.onBringToFront = function(){
	this.jsWindow.bringToFront();
}

JSWindow.prototype.bringToFront = function(){
	// if not already the last child of the document.body, make it so
	if( document.body.childNodes[document.body.childNodes.length-1] !== this.oTable ){
		// move to bottom of document
		document.body.appendChild(this.oTable);
	}
}

JSWindow.prototype.tdOnMouseDown = function(){
	this.jsWindow.onMouseDown();
}

JSWindow.prototype.onMouseDown = function(){
	// record that an onmousedown has just occurred
	this.bDown = true;
	
	// link from body to this JSWindow object
	document.body.jsWindow = this;

	// save body mouse handlers
	this.saveMouseMove = document.body.onmousemove;
	this.saveMouseUp = document.body.onmouseup;

	// set new handlers.
	document.body.onmousemove = JSWindow.prototype.bodyOnMouseMove;
	document.body.onmouseup = JSWindow.prototype.bodyOnMouseUp;
}

JSWindow.prototype.bodyOnMouseMove = function(evt){
	var e = window.event ? window.event : evt;
	if(this.jsWindow)
		this.jsWindow.onMouseMove(e);
}

JSWindow.prototype.onMouseMove = function(evt){
	// if mouse not down, stop the move (for IE only)
	if( (document.all) && !(evt.button & 1) ){
		this.onMouseUp();
		return;
	}
	if( this.bDown ){
		this.dx = parseInt(this.oTable.style.left, 10) - evt.clientX;
		this.dy = parseInt(this.oTable.style.top, 10) - evt.clientY;
		this.bDown = false;
	}else{
		this.oTable.style.left = Math.max((this.dx + evt.clientX),0) + "px";
		this.oTable.style.top = Math.max((this.dy + evt.clientY),0) + "px";
	}
}

JSWindow.prototype.bodyOnMouseUp = function(){
	if(this.jsWindow)
		this.jsWindow.onMouseUp();
}

JSWindow.prototype.onMouseUp = function(){
	document.body.onmouseup = this.saveMouseUp;
	document.body.onmousemove = this.saveMouseMove;
	document.body.jsWindow = null;
}

JSWindow.prototype.onMinimize = function(){
	this.jsWindow.minimize();
}

JSWindow.prototype.minimize = function(){
	// hide the content
	this.oContent.style.visibility = "hidden";
	this.oContent.style.position = "absolute";
	document.body.appendChild(this.oContent);
	
	this.oTable.deleteRow(1);
	
	// save current position
	this.saveX = this.oTable.style.left;
	this.saveY = this.oTable.style.top;
	
  // get the "window bar"
	if( !window.jsWindowBar ){
		window.jsWindowBar = document.createElement("span");
		document.body.appendChild(window.jsWindowBar);
	}
	
	window.jsWindowBar.appendChild(this.oTable);
	this.oTable.style.position = "static";
	this.oTable.style.left = "0px";
	this.oTable.style.top = "0px";
	
	this.oMinTD.innerHTML = "<img src='" + imageDir + "maximize.jpg'>";
	this.oMinTD.onmousedown = JSWindow.prototype.onMaximize;
	this.oTable.style.width = "220px";
	this.oTable.style.borderBottom = "0px";
}

JSWindow.prototype.onMaximize = function(){
	this.jsWindow.maximize();
}

JSWindow.prototype.maximize = function(){
	document.body.appendChild(this.oTable);
	this.oTable.style.position = "absolute";
	
	this.oTable.style.left = this.saveX;
	this.oTable.style.top = this.saveY;
	this.oTable.style.width = this.width + "px"
	this.oTable.style.borderBottom = "1px solid #000000";
	
	// add the content again.
	oTR = this.oTable.insertRow(1);
	
 	this.oContentTD = oTR.insertCell(0);
	this.oContentTD.colSpan = 3;
	this.oContentTD.innerHTML = document.all["Div" + this.id].innerHTML;
	
	//oTD.appendChild(this.oContent);
	this.oContent.style.position = "static";
	this.oContent.style.visibility = "visible";
	this.oContentTD.style.backgroundColor = this.bgcolor;
	this.oContentTD.className = "JSWindowContentStyle";
	
 	this.oMinTD.style.paddingRight = "1px";	
	this.oMinTD.innerHTML = "<img src='" + imageDir + "minimize.jpg'>";
	this.oMinTD.onmousedown = JSWindow.prototype.onMinimize;
}

JSWindow.prototype.onMaximize = function(){
	this.jsWindow.maximize();
}

JSWindow.prototype.close = function(){	
	// remove from browser document
	this.oTable.parentNode.removeChild(this.oTable);
}

JSWindow.prototype.onClose = function(){
	this.jsWindow.close();
}

function hideDiv(divNumber){
	for(var count = 1; count <= divNumber;){
		document.getElementById('Div' + count).style.display = 'none';
		count++;
	}
}

function createWindow(title, width, popupColor, windowID, x, y){
	if(document.getElementById('Window ' + windowID)){
		closeWindow(windowID);
		/*
		var chNodes = document.body.childNodes;
		for(i=0;i<chNodes.length;i++){
			if(chNodes[i].id == ("Window " + windowID)){
				document.body.removeChild(chNodes[i]);
				break;
			}
		}
		*/
	}
	new JSWindow(title, document.getElementById("divPopup"), x, y, windowID, width, popupColor);
}

function closeWindow(windowID){
	if(windowID==1){
		closeWindow(2);
	}
	var chNodes = document.body.childNodes;
	for(i=0;i<chNodes.length;i++){
		if(chNodes[i].id == ("Window " + windowID)){
			document.body.removeChild(chNodes[i]);
			break;
		}
	}
}

//========滑鼠座標=========
var mousex = 0;
var mousey = 0;
var grabx = 0;
var graby = 0;
var orix = 0;
var oriy = 0;
var elex = 0;
var eley = 0;
var algor = 0;
var dragobj = null;
init();

function falsefunc(){ return false; } //used to block cascading events

function init(){
	document.onmousemove = getMouseXY; //getMouseXY(event) implied on NS, getMouseXY(null) implied on IE
	getMouseXY();
}
function getMouseXY(e){ //works on IE6,FF,Moz,Opera7
	if(!e){
		e = window.event; //works on IE, but not NS (we rely on NS passing us the event)
	}
	if(e){ 
		if(e.pageX || e.pageY){ //this doesn't work on IE6!! (works on FF,Moz,Opera7)
			mousex = e.pageX;
			mousey = e.pageY;
			algor = '[e.pageX]';
			if(e.clientX || e.clientY)
				algor += '[e.clientX]';
		}else if(e.clientX || e.clientY){ //works on IE6,FF,Moz,Opera7
			mousex = e.clientX;
			mousey = e.clientY;
			if(document.body && document.body.scrollLeft){
				mousex += document.body.scrollLeft;
				mousey += document.body.scrollTop;
			}
			algor = '[e.clientX]';
			if(e.pageX || e.pageY)
				algor += '[e.pageX]';
		}  
	}
}
function grab(context){
	document.onmousedown = falsefunc; //in NS this prevents cascading of events, thus disabling text selection
	dragobj = context;
	dragobj.style.zIndex = 10; //move it to the top
	document.onmousemove = drag;
	document.onmouseup = drop;
	grabx = mousex;
	graby = mousey;
	elex = orix = dragobj.offsetLeft;
	eley = oriy = dragobj.offsetTop;
	getMouseXY();
}
//parameter passing is important for NS family
function drag(e){
	if(dragobj){
		elex = orix + (mousex-grabx);
		eley = oriy + (mousey-graby);
		dragobj.style.position = "absolute";
		dragobj.style.left = (elex).toString(10) + 'px';
		dragobj.style.top  = (eley).toString(10) + 'px';
	}
	getMouseXY(e);
	return false; //in IE this prevents cascading of events, thus text selection is disabled
}
function drop(){
	if(dragobj){
		dragobj.style.zIndex = 0;
		dragobj = null;
	}
	getMouseXY();
	document.onmousemove = getMouseXY;
	document.onmouseup = null;
	document.onmousedown = null; //re-enables text selection on NS
}
// =====POPUP視窗===========
function popupForm(ap_url, pop_title, pop_width, pop_left, pop_top, pop_winId) {
	if (pop_left > window.document.body.clientWidth - pop_width) {
		pop_left = window.document.body.clientWidth - pop_width - 9;
	}
	if (pop_left < 0) {
		pop_left = 9;
	}
	dojo.xhrPost({
		url : ap_url,
		load : function(response, ioArgs) {
			document.getElementById("popupCont").innerHTML = response;
			createWindow(pop_title, pop_width, '#FFFFFF', pop_winId, pop_left, pop_top);
		}
	});
}
// =====POPUP組織視窗 for 選人員===========
function popupOrg(org_url, excute_function, pop_width, pop_left, pop_top) {
	if (pop_left > window.document.body.clientWidth - pop_width) {
		pop_left = window.document.body.clientWidth - pop_width - 9;
	}
	if (pop_left < 0) {
		pop_left = 9;
	}
	dojo.xhrPost({
		url : org_url,
		content : {
			excuteFunction : excute_function
		},
		load : function(response, ioArgs) {
			document.getElementById("popupCont").innerHTML = response;
			createWindow("選擇人員", pop_width, '#FFFFFF', 1, pop_left, pop_top);
		}
	});
}
// =====統一的dialog=====
function eipDialogPopup(url, title) {
	var dialog = dijit.byId("eipDialog");
	dialog.href = url;
	dialog.id = "eipDialog";
	dialog.refreshOnShow = true;
	dialog.titleNode.innerHTML = title;
/*	// ====指定寬度=====
	if (width != undefined) {
		dialog.domNode.style.width = width;
	} else {
		dialog.domNode.style.width = "";
	}
	// ====指定高度=====
	if (height != undefined) {
		dialog.domNode.style.height = height;
		dialog.domNode.style.overflow = "auto";
	} else {
		dialog.domNode.style.height = "";
		dialog.domNode.style.overflow = "hidden";
	}*/
	dialog.refresh();
	dialog.show();
}
function eipDialogClose() {
	dijit.byId("eipDialog").hide();
	dijit.byId("eipDialog").destroyDescendants();
}
function nbgDialogPopup(url, title) {
	var dialog = dijit.byId("nbgDialog");
	dialog.href = url;
	dialog.id = "nbgDialog";
	dialog.refreshOnShow = true;
	if (title != undefined)
		dialog.titleNode.innerHTML = title;
	dialog.refresh();
	dialog.show();
}
function nbgDialogClose() {
	dijit.byId("nbgDialog").hide();
	dijit.byId("nbgDialog").destroyDescendants();
}
// 可執行script的Dialog
function exeDialogPopup(url, title) {
	var dialog = dijit.byId("exeDialog");
	dialog.href = url;
	dialog.id = "exeDialog";
	dialog.refreshOnShow = true;
	if (title != undefined)
		dialog.titleNode.innerHTML = title;
	dialog.executeScripts = true;
	dialog.refresh();
	dialog.show();
}
function exeDialogClose() {
	dijit.byId("exeDialog").hide();
	dijit.byId("exeDialog").destroyDescendants();
}
function dialogShow(url, title, className, width, action, shtml) {
	dijit.byId("dialogBody").set("href", url);
	document.getElementById("dialogTitle").innerHTML = title;
    document.getElementById("dialogModal").querySelector(".modal-dialog").setAttribute("class", "modal-dialog modal-dialog-scrollable");
    if(className != "" && className != undefined){
		document.getElementById("dialogModal").querySelector(".modal-dialog").classList.add(className);
    }
    document.getElementById("dialogModal").querySelector(".modal-dialog").removeAttribute("style");
    if(width != "" && width != undefined){
		document.getElementById("dialogModal").querySelector(".modal-dialog").setAttribute("style", "width:" + width);
    }
    if((action == "" || action == undefined) && (shtml == "" || shtml == undefined)){
		document.getElementById("dialogModal").querySelector(".modal-footer").style.display = "none";
    }else{
		document.getElementById("dialogModal").querySelector(".modal-footer").style.display = "";
		if(action != undefined && action != ""){
			var btn = document.createElement("button");
			btn.setAttribute("type", "button");
			btn.setAttribute("class", "btn correct-btn");
			btn.setAttribute("id", "dialogAction");
			btn.setAttribute("onClick", action);
			var text = document.createTextNode("確定");
			btn.appendChild(text);
			document.getElementById("divBtn").innerHTML = btn.outerHTML;
		}else{
			document.getElementById("divBtn").innerHTML = shtml;
		}
    }
    $("#dialogModal").show();
}
function dialogHide() {
    $("#dialogModal").hide();
    document.getElementById("dialogTitle").innerHTML = "";
    document.getElementById("dialogAction").removeAttribute("onClick");
    dijit.byId("dialogBody").destroyDescendants();
}
function dialogShow2(url, title, className, width, action, shtml) {
	dijit.byId("dialogBody2").set("href", url);
	document.getElementById("dialogTitle2").innerHTML = title;
    document.getElementById("dialogModal2").querySelector(".modal-dialog").setAttribute("class", "modal-dialog modal-dialog-centered modal-dialog-scrollable");
    if(className != "" && className != undefined){
		document.getElementById("dialogModal2").querySelector(".modal-dialog").classList.add(className);
    }
    document.getElementById("dialogModal2").querySelector(".modal-dialog").removeAttribute("style");
    if(width != "" && width != undefined){
		document.getElementById("dialogModal2").querySelector(".modal-dialog").setAttribute("style", "width:" + width);
    }
    if((action == "" || action == undefined) && (shtml == "" || shtml == undefined)){
		document.getElementById("dialogModal2").querySelector(".modal-footer").style.display = "none";
    }else{
		document.getElementById("dialogModal2").querySelector(".modal-footer").style.display = "";
		if(action != undefined && action != ""){
			var btn = document.createElement("button");
			btn.setAttribute("type", "button");
			btn.setAttribute("class", "btn correct-btn");
			btn.setAttribute("id", "dialogAction2");
			btn.setAttribute("onClick", action);
			var text = document.createTextNode("確定");
			btn.appendChild(text);
			document.getElementById("divBtn2").innerHTML = btn.outerHTML;
		}else{
			document.getElementById("divBtn2").innerHTML = shtml;
		}
    }
    $("#dialogModal2").show();
}
function dialogHide2() {
    $("#dialogModal2").hide();
    document.getElementById("dialogTitle2").innerHTML = "";
    document.getElementById("dialogAction2").removeAttribute("onClick");
    dijit.byId("dialogBody2").destroyDescendants();
}
function hidePopupLayer(){
	//dialogModal2是第二層，所以若已打開就要先關
	if(document.getElementById("dialogModal2").style.display == "block"){
		dialogHide2();
	}else{
		if(document.getElementById("dialogModal").style.display == "block")
			dialogHide();
	}
	//以前的寫法nbgDialog只會是第一層，eipDialog可能是第一層也可能是第二層，所以第二層如果已開要先關
	if(dijit.byId("eipDialog").open){
		eipDialogClose();
	}else{
		if(dijit.byId("nbgDialog").open)
			nbgDialogClose();
	}
}
/**
 * 帶輸入框版本的彈出視窗
 * @param {string} title - 彈出視窗的標題
 * @param {obj} optionObj - 客製的設定參數
 * @see {@link https://sweetalert2.github.io/}
 * 
 * @returns {promise} - sweetalert的promise
 */
function sweetAlertInput(title = '', optionObj = {}) {
	return Swal.fire({
		titleText: title,
		input: "text",
		inputAttributes: {
			autocapitalize: "off",
			autocomplete: 'off',
		},
		showCancelButton: true,
		allowOutsideClick: false,
		confirmButtonText: "確認",
		cancelButtonText: '取消',
		reverseButtons: true,
		focusConfirm: false,
		width: 300,
		buttonsStyling: false,
		//輸入資料驗證範例
		inputValidator: (value) => {
			return new Promise((resolve) => {
				let re = /[\\:\/\*\?"<>\|]+/g;
				if (value === "") {
					resolve('請輸入名稱')
				} else if (re.test(value)) {
					resolve('名稱不可包含 \\ : / * ? \" < > | 等字元')
				} else {
					resolve();
				}
			});
		},
		customClass: {
			cancelButton: "btn cancel-btn",
			confirmButton: "btn correct-btn mx-1",
			title: 'fs-5 fw-normal title-left',
			actions: 'btn-right',
			input: 'input-width form-control-g',
			htmlContainer: 'input-width2',
			validationMessage: 'validation-message',
		},
		showClass: {
			popup: `
		      animate__animated
		      animate__fadeInDown
		      animate__faster
		    `
		},
		hideClass: {
			popup: `
		      animate__animated
		      animate__fadeOutUp
		      animate__faster
		    `
		},
		...optionObj,
	})
}

/**
 * 錯誤通知提示
 * @param {string} title - 通知標題
 * @param {obj} optionObj - 客製的設定參數
 * @see {@link https://sweetalert2.github.io/}
 * 
 * @returns {promise} - sweetalert的promise
 */
function sweetAlertTipShow(title = '', optionObj = {}) {
	return Swal.fire({
		title,
		iconHtml: '<div class="modal-icon warning-modal-icon"></div>',
		showCancelButton: false,
		allowOutsideClick: false,
		confirmButtonText: "確認",
		focusConfirm: false,
		width: 300,
		animation: false,
		buttonsStyling: false,
		reverseButtons: true,
		customClass: {
			icon: 'no-border-icon', // 去除icon邊框的class名稱
			confirmButton: "btn correct-btn mx-1",
			cancelButton: "btn cancel-btn",
			title: 'fs-5 fw-normal',
		},
		...optionObj,
	})
}

/**
 * 刪除前的確認框
 * @param {string} title - 要刪除的名稱
 * @param {obj} optionObj - 客製的設定參數
 * @see {@link https://sweetalert2.github.io/}
 * 
 * @returns {promise} - sweetalert的promise
 */
function removeSweetAlertShow(title = '', optionObj = {}) {
	return Swal.fire({
		title: "確定刪除「" + title + "」?",
		iconHtml: '<div class="modal-icon delte-modal-icon"></div>',
		showCancelButton: true,
		allowOutsideClick: false,
		confirmButtonText: "確認",
		cancelButtonText: '返回',
		reverseButtons: true,
		focusConfirm: false,
		width: 300,
		animation: false,
		buttonsStyling: false,
		customClass: {
			icon: 'no-border-icon', // 去除icon邊框的class名稱
			cancelButton: "btn cancel-btn",
			confirmButton: "btn correct-btn mx-1",
			title: 'fs-5 fw-normal',
		},
		...optionObj,
	})
}