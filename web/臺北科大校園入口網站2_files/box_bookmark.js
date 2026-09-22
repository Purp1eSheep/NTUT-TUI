//========書籤管理=========
function bookmarkMgr(){
	dojoAjaxHref("bookmarkMgr.do");
}
function bookmarkPop(id, act, type){
	eipDialogPopup("bookmarkSet.do?id="+id+"&type="+type+"&pop=true", act + "書籤資訊");
}
function bookmarkSet(id,type){
	dojo.xhrPost({
		url: "bookmarkSet.do",
		content: {id: id, type: type},
		load: function(response, ioArgs) {
			var theElements = document.getElementsByTagName("input");
			for(var i=0; i<theElements.length; i++){
				if(theElements[i].type == "button"){
					theElements[i].disabled = true;
				}
			}
			document.getElementById("bookmarkRec_"+id).innerHTML = response;
		}
	});
}
function bookmarkSwitch(type){
	if(type == '2'){
		document.getElementById("myFolderName").disabled = false;
		document.getElementById("bookmarkLink").disabled = false;
		document.getElementById("trBookmarkLink").style.display = "";
	}else{
		document.getElementById("myFolderName").disabled = true;
		document.getElementById("bookmarkLink").disabled = true;
		document.getElementById("trBookmarkLink").style.display = "none";
	}
}
function bookmarkMdy(id){
	var pass = true;
	if(document.getElementById("bookmarkSort")){
		var bmName = document.getElementById("bookmarkName").value;
		var bmLink = document.getElementById("bookmarkLink").value;
		var bmSort = document.getElementById("bookmarkSort");
		if(isNaN(bmSort.value) || bmSort.value.replace(/[\s　]+/g, "") == ''){
			bmSort.value = "0";
		}
		if(bmName.replace(/[\s　]+/g, "") == '' || (document.getElementById("myLink") && document.getElementById("myLink").checked && bmLink.replace(/[\s　]+/g, "") == '')){
			pass = false;
			alert("名稱/URL欄位不得為空白！");
		}
	}
	if(pass){
		dojo.xhrPost({ 
			url: "bookmarkMdy.do",
			form: "bookmarkValueForm",
			content: {id: id},
			load: function(response, ioArgs) {
				eipDialogClose();
				bookmarkRefresh();
			}
		});
	}
}
function bookmarkDel(id,type){
	var pass = true;
	var msg = "注意！確定要執行刪除？\n刪除的資訊將無法救回....";
	if(type==1){
		msg = "資料夾底下的連結將一併刪除，\n確定要這麼做嗎？";
	}else if(type==2){
		msg = "確定要刪除書籤連結？";
	}
	if(id=='' && type=='0'){
		var theElements = document.getElementsByName("bmRecId");
		for(var i=0; i<theElements.length; i++){
			if(theElements[i].type=="checkbox" && theElements[i].checked==true){
				id += theElements[i].value + ",";
			}
		}
		if(id==''){
			pass = false;
			alert("抱歉！您尚未勾選任何項目。");
		}
	}
	if(pass){
		if(confirm(msg)){
			dojo.xhrPost({
				url: "bookmarkDel.do",
				content: {id: id, type: type},
				load: function(response, ioArgs){
					bookmarkRefresh();
				}
			});
		}
	}
}
function selectAllUnder(id){
	var theElements = document.getElementsByName("bmRecId");
	if(id==''){
		if(document.getElementById("selectAllBookmark").className == "bookmarkSelect"){
			document.getElementById("selectAllBookmark").className = "bookmarkCancel";
			for(var i=0; i<theElements.length; i++){
				if(theElements[i].type == "checkbox"){
					theElements[i].checked = true;
				}
			}
		}else{
			document.getElementById("selectAllBookmark").className = "bookmarkSelect";
			for(var i=0; i<theElements.length; i++){
				if(theElements[i].type == "checkbox"){
					theElements[i].checked = false;
				}
			}
		}
	}else{
		if(document.getElementById("cbF"+id).checked){
			for(var i=0; i<theElements.length; i++){
				if(theElements[i].id.indexOf("cb"+id+"-")==0){
					theElements[i].checked=true;
				}
			}
		}else{
			for(var i=0; i<theElements.length; i++){
				if(theElements[i].id.indexOf("cb"+id+"-")==0){
					theElements[i].checked=false;
				}
			}
		}
	}
}
function selectCheck(id){
	if(document.getElementById("cbF"+id).checked){
		document.getElementById("cbF"+id).checked = false;
	}
}
function bookmarkMov(id){
	var isFolder = false;
	var theElements = document.getElementsByName("bmRecId");
	for(var i=0; i<theElements.length; i++){
		if(theElements[i].type=="checkbox" && theElements[i].id.indexOf("cbF")==0){
			if(theElements[i].checked==true){
				isFolder = true;
			}
			theElements[i].checked=false;
		}
		if(theElements[i].type=="checkbox" && theElements[i].checked==true){
			id += theElements[i].value + ",";
		}
	}
	if(id==''){
		if(isFolder){
			alert("抱歉！資料夾無法進行搬移。");
		}else{
			alert("抱歉！您尚未勾選任何項目。");
		}
	}else{
		eipDialogPopup("bookmarkMov.do?id="+id, "書籤大量搬移");
	}
}
function bookmarkNext(dn,ou,eipId){
	var divTag = document.getElementById("bm-div"+ou);
	var img = document.getElementById("bm-Img"+ou);
	if(divTag.innerHTML == ""){
		dojo.xhrPost({ 
			url: "publicBookmarkNext.do",
			content: {dn: dn},
			load: function(response, ioArgs) {
				divTag.innerHTML = response;
			}
		});
		img.src = "template/"+eipId+"/arrow_down.gif";
	}else{
		divTag.innerHTML = "";
		img.src = "template/"+eipId+"/arrow_right.gif";
	}
}
function bookmarkFolder(id, eipId, mgr){
	var dom = document.getElementById("bmFolder"+id);
	if(document.getElementById("bm-div"+id).innerHTML == ""){
		var chk = 0;
		if(document.getElementById("cbF"+id).checked){
			chk = 1;
		}
		dijit.byId("bm-div"+id).set("href", "bookmarkFolder.do?id="+id+"&chk="+chk+"&mgr="+mgr);
		dom.style.backgroundImage = "url('images/folderOpen.png')";
	}else{
		dijit.byId("bm-div"+id).destroyDescendants();
		dom.style.backgroundImage = "url('images/svfolder.png')";
	}
}
function bookmarkImportForm(quota){
	var shtml = "<p>＊注意！目前僅支援IE的匯出格式，副檔名.htm。</p>";
	eipDialogPopup("fileUploadForm.do?uploadQuota="+quota+"&shtml="+encodeURIComponent(shtml)+"&jscript=bookmarkImport('"+quota+"')", "匯入書籤");
}
function bookmarkImport(quota){
	var fileName = document.getElementById("filename");
	if(fileName.value==""){
		alert("請選擇檔案上傳。");
	}else{
		var lastIndex = fileName.value.lastIndexOf(".");
		var fileType = fileName.value.substring(lastIndex+1).toLowerCase();
		if(fileType=='htm'||fileType=='csv'){
			document.getElementById("showZone").innerHTML = "<img src='images/bar.gif'>";
			document.getElementById("uploadBtn").value = "匯入中...";
			document.getElementById("uploadBtn").disabled = true;
			dojo.io.iframe.send({
				form : "uploadForm",
				url : "bookmarkImport.do?uploadQuota="+quota,
				handleAs : "html", //response type from the server
				handle: function(response, ioArgs){
					bookmarkRefresh();
				}
			});
		}else{
			alert("上傳檔案格式不符！\n請重新確認....");
		}
	}
}
function bookmarkRefresh(){
	if(dijit.byId("div_bookmarkContent")){
		dijit.byId("div_bookmarkContent").set("href", "bookmarkBox.do");
	}else{
		if(document.getElementById("frameStandbookmark")){
			frameStandTemp = document.getElementById("frameStandbookmark");
			frameStandTemp.src = "bookmarkBox.do";
		}else{
			bookmarkMgr();
		}
	}
}