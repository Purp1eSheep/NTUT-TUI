


//=====點選「存檔（個人）」==========
function boxPersonalSave(){
	dojo.xhrPost({ 
		url: "boxPersonalSave.do",
		form: "boxForm",
		load: function(response, ioArgs){
			if(confirm(/*存檔完成。是否返回首頁？*/"存檔完成。\n是否返回首頁？")){
				toIndex(); //====返回首頁====
			//}else{
				//boxPersonalIndex(); //====重新顯示=====
			}
		}
	});
}
//=====點選「存檔（個人）」==========
function boxPersonalReset(){
	dojo.xhrPost({ 
		url: "boxPersonalReset.do",
		load: function(response, ioArgs){
			if(confirm(/*存檔完成。是否返回首頁？*/"存檔完成。\n是否返回首頁？")){
				toIndex(); //====返回首頁====
			}else{
				boxPersonalIndex(); //====重新顯示=====
			}
		}
	});
}

//=====點選「首頁功能框設定（管理者）」==========
function boxAdminIndex(){
	dojoAjaxHref("boxAdminIndex.do");
}
//=====首頁功能框設定「存檔」==========
function boxAdminSave(box_id){
	var theVisible = document.getElementsByName("box_visible");
	var theName = document.getElementsByName("box_name");
	var theType = document.getElementsByName("box_type");
	var theUrl = document.getElementsByName("box_url");
	var theNonclosable = document.getElementsByName("box_nonclosable");
	var theVisible = document.getElementsByName("box_visible");
	var theClick = null;
	for(i=0;i<theVisible.length;i++){
		if(theVisible[i].value == box_id){
			theClick = i;
		}
	}
	var bPass = true;
	var param = "";
	if(!theVisible[theClick].checked && theNonclosable[theClick].checked){
		alert("此功能模組為「必要」，故也必須勾選「顯示」。");
		bPass = false;
	}else if(theName[theClick].value == ""){
		alert("「名稱」不能空白。");
		theName[theClick].focus();
		bPass = false;
	}else if(theUrl[theClick].value == ""){
		alert("「網址」不能空白。");
		theUrl[theClick].focus();
		bPass = false;
	}
	if(bPass){
		dojo.xhrPost({ 
			url: "boxAdminSave.do",
			content: {boxName: theName[theClick].value, boxUrl: theUrl[theClick].value, boxId: theVisible[theClick].value,
					 boxType: theType[theClick].value, boxNonclosable: theNonclosable[theClick].checked, boxVisible: theVisible[theClick].checked},
			load: function(response, ioArgs){
				alert(response);
				boxAdminIndex();
			}
		});
	}
}
//====開始執行Stand BOX======
function boxStandAll(){
	var theStandIds = document.getElementsByName("standId");
	var theStandUrls = document.getElementsByName("standUrl");
	var frameStandTemp = null;
	var isClear = true;
	for(i=0;i<theStandIds.length;i++){
		if(document.getElementById("divStand"+theStandIds[i].value)){
			frameStandTemp = document.getElementById("frameStand"+theStandIds[i].value);
			frameStandTemp.src = theStandUrls[i].value;
		}else
			isClear = false;
	}
	if(isClear)
		clearInterval(intervalStand);
}
//====開始執行RSS BOX======
function boxRssAll(){
	var theRssIds = document.getElementsByName("rssId");
	var theRssUrls = document.getElementsByName("rssUrl");
	//alert(theRssUrls);
	var frameRssTemp = null;
	var isClear = true;
	for(i=0;i<theRssIds.length;i++){
		if(document.getElementById("divRss"+theRssIds[i].value)){
			frameRssTemp = document.getElementById("frameRss"+theRssIds[i].value);
			frameRssTemp.src = "boxRssShow.do?rssId="+theRssIds[i].value+"&rssUrl="+encodeURIComponent(theRssUrls[i].value);
			//alert(frameRssTemp.src);
		}else
			isClear = false;
	}
	if(isClear)
		clearInterval(intervalRss);
}
//====開始執行HTML BOX======
function boxHtmlAll(){
	var theHtmlIds = document.getElementsByName("htmlId");
	var theHtmlUrls = document.getElementsByName("htmlUrl");
	var frameHtmlTemp = null;
	for(i=0;i<theHtmlIds.length;i++){
		frameHtmlTemp = document.getElementById("frameHtml"+theHtmlIds[i].value);
		frameHtmlTemp.src = theHtmlUrls[i].value;
	}
}
//=====點選「首頁功能框設定（管理者）」新版==========
function boxMgrIndex(){
	dojoAjaxHref("boxMgrIndex.do");
}
//=====點選任一box，顯示內容==========
function boxMgrForm(box_id){
	dojoAjaxHref("boxMgrForm.do?boxId="+encodeURIComponent(box_id), "divBoxMgrForm");
}

//===========
function rssShow(rss_url,rss_id){
	dojo.xhrPost({ 
		url: "boxRssShow.do",
		content: {isBox: "false", rssUrl: rss_url, rssId: rss_id},
		load: function(response, ioArgs){
			dojo.byId("floatingBoxParentContainer").innerHTML = response;
		}
	});
}
//=====點選「存檔（個人）」==========
function boxPersonalDel(colId, boxId){
	var removeNode = document.getElementById("box_" + boxId);
	//====移除box======
	document.getElementById("Column" + colId).removeChild(removeNode);
	//====移除後，重新chk box======
	chkAllBox("DEL");	//====位於eip.js=====
}
//===功能框重新整理===
function boxReload(boxId){
	if(dijit.byId("div_"+boxId+"Content")){
		var theHref = dijit.byId("div_"+boxId+"Content").refresh();
	}
}
