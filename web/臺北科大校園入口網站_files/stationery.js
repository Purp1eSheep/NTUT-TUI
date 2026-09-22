//====物品管理======
function stationeryMgrIndex(area,levelOne){
	dojoAjaxHref("stationeryMgrIndex.do?area="+area+"&levelOne="+levelOne);
}
//====物品領用======
function stationeryApplyIndex(area,levelOne){
	dojoAjaxHref("stationeryApplyIndex.do?area="+area+"&levelOne="+levelOne);
}
//===選取物品====
function __stationeryAppendForm(){
	dijit.byId("divStationeryAppend").set("href", "stationeryAppendForm.do?area="+document.getElementById("area").value);
}
function stationeryAppendForm(){
	dojoAjaxHref("stationeryAppendForm.do?area="+area+"&levelOne="+levelOne,"divStationeryAppend");
}

//===選擇【類】後改變【項】=======
function stationeryTypeTwo(){
	var levelOne = document.getElementById("levelOne").value;
	dijit.byId("divStationeryTypeTwo").set("href", "stationeryTypeTwo.do?levelOne="+levelOne);
	document.getElementById("divStationeryTypeThree").innerHTML = "";
}
//===選擇【項】後改變【目】=======
function stationeryTypeThree(){
	var levelOne = document.getElementById("levelOne").value;
	var levelTwo = document.getElementById("levelTwo").value;
	if(levelTwo == "----"){
		document.getElementById("divStationeryTypeThree").innerHTML = "";
	}else{
		dijit.byId("divStationeryTypeThree").set("href", "stationeryTypeThree.do?levelOne="+levelOne+"&levelTwo="+levelTwo);
	}
}
//===顯示此類物品=======
function stationeryItemList(){
	var levelOne = document.getElementById("levelOne").value;
	var levelTwo = document.getElementById("levelTwo").value;
	if(levelTwo == "----"){
		alert("請選擇【項】。");
	}else{
		var levelThree = document.getElementById("levelThree").value;
		
		var param = "";
		param += "area="+document.getElementById("area").value;
		param += "&levelOne="+levelOne;
		param += "&levelTwo="+levelTwo;
		param += "&levelThree="+levelThree;
		param += "&key="+document.getElementById("listKey").value;
		dijit.byId("divStationeryItemList").set("href", "stationeryItemList.do?"+param);
	}
}
function enterDown(e){
	var keyCode=e.keyCode;
	if (keyCode == 13){
	 	stationeryItemSearch();
	}
}
//====關鍵字搜尋====
function __stationeryItemSearch(){
	var theKwd = document.getElementById("stationerySearchKwd");
	var theKey = document.getElementById("listKey");
	if(theKwd.value == ""){
		alert("請輸入【關鍵字】。");
		theKwd.focus();
	}else{
		dojoAjaxHref("stationeryItemSearch.do?stationerySearchKwd="+encodeURIComponent(theKwd.value)+"&area="+area+"&levelOne="+levelOne+"&key="+theKey.value,"divStationeryItemList");
	}
}
function stationeryItemSearch(){
	var theKwd = document.getElementById("stationerySearchKwd");
	var theKey = document.getElementById("listKey");
	if(theKwd.value == ""){
		alert("請輸入【關鍵字】。");
		theKwd.focus();
	}else{
		var theDivName;
		if(document.getElementById("divStationeryItemList"))
			theDivName = "divStationeryItemList";
		else if(document.getElementById("divStationeryMgrList"))
			theDivName = "divStationeryMgrList";
			
		dojoAjaxHref("stationeryItemSearch.do?stationerySearchKwd="+encodeURIComponent(theKwd.value)+"&area="+area+"&levelOne="+levelOne+"&key="+theKey.value,theDivName);
	}
}

function __stationeryItemSearch(){
	var theKwd = document.getElementById("stationerySearchKwd");
	var theKey = document.getElementById("listKey");
	if(theKwd.value == ""){
		alert("請輸入【關鍵字】。");
		theKwd.focus();
	}else{
		dojoAjaxHref("stationeryItemSearch.do?stationerySearchKwd="+encodeURIComponent(theKwd.value)+"&area="+document.getElementById("area").value+"&key="+theKey.value,"divStationeryItemList");
	}
}
//===顯示照片=======
function stationeryPhotoShow(id,name,view){
	eipDialogPopup("stationeryPhotoShow.do?id="+id+"&view="+view, name+" 實品照");
}
