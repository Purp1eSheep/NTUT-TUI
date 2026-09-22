function questionBankInit(){
	dojoAjaxHref("questionBankInit.do");
}
function questionBankList(type){
	dijit.byId("divQuestionList").set("href", "questionBankList.do?type=" + type + "&page=1");
}
function questionBankShow(type){	
	nbgDialogPopup("questionBankList.do?type=" + type + "&page=1", "題庫選題");
}
function questionBankPage(page){
	var type = document.getElementById("questionType").value;
	nbgDialogPopup("questionBankList.do?type=" + type + "&page=" + page, "題庫選題");
}
function questionBankSync(id){
	if(document.getElementById("questionBank" + id).checked){
		var sTemp = "<input type='hidden' id='questionCheck" + id + "' name='questionCheck' value='" + id + "'>";
		document.getElementById("divQuestionSelect").innerHTML += sTemp;
	}else{
		var domParent = document.getElementById("divQuestionSelect");
		var domChild = document.getElementById("questionCheck" + id);
		domParent.removeChild(domChild);
	}
}
function questionBankPour(){
	document.getElementById("questionBankBtn").disabled = true;
	var whichField = document.getElementById("whichField") ? document.getElementById("whichField").value : "1";
	var insertCount = document.getElementById("insertCount") ? document.getElementById("insertCount").value : "";
	dojo.xhrPost({ 
		url: "questionBankPour.do",
		form: "questionaryEditForm",
		content: {"whichField": whichField, "insertCount": insertCount},
		load: function(response, ioArgs) {
			nbgDialogClose();
			document.getElementById("divQuestionSelect").innerHTML = "";
			dijit.byId("divQuestionDisplay").refresh();
		}
	});
}
function questionBankEdit(id){
	nbgDialogPopup("questionBankEdit.do?id="+id, "編輯題目");
}
function questionBankSave(){
	dojo.xhrPost({ 
		url: "questionBankSave.do",
		form: "questionBankForm",
		load: function(response, ioArgs) {
			nbgDialogClose();
		}
	});
}
function questionBankImportForm(quota){
	var dn = document.getElementById("questionaryDn").value;
	var shtml = "<p><a href='questionBankExport.do' target='_blank'>====&gt;&nbsp;格式範例文件下載&nbsp;&lt;====</a></p>";
	eipDialogPopup("fileUploadForm.do?uploadQuota="+quota+"&otherParam="+encodeURIComponent(dn)+"&shtml="+encodeURIComponent(shtml)+"&jscript=questionBankImport('"+quota+"')", "匯入題目");
}
function questionBankImport(quota){
	var fileName = document.getElementById("filename");
	if(fileName.value == ""){
		alert("請選擇檔案上傳。");
	}else{
		var lastIndex = fileName.value.lastIndexOf(".");
		var fileType = fileName.value.substring(lastIndex+1).toLowerCase();
		if(fileType == 'csv'){
			var dn = document.getElementById("param").value;
			document.getElementById("showZone").innerHTML = "<img src='images/bar.gif'>";
			document.getElementById("uploadBtn").value = "匯入中...";
			document.getElementById("uploadBtn").disabled = true;
			dojo.io.iframe.send({
				form: "uploadForm",
				url: "questionBankImport.do?uploadQuota="+quota+"&param="+encodeURIComponent(dn),
				handleAs: "html", //response type from the server
				handle: function(response, ioArgs){
					questionBankShow(1);
				}
			});
		}else{
			alert("上傳檔案格式不符！\n請重新確認....");
		}
	}
}
function questionLinkEdit(dn){
	nbgDialogPopup("questionLinkEdit.do?dn=" + encodeURIComponent(dn), "編輯跳題");
}
function questionLinkSave(){
	dojo.xhrPost({ 
		url: "questionLinkSave.do",
		form: "questionLinkForm",
		load: function(response, ioArgs) {
			nbgDialogClose();
		}
	});
}
function questionJump(ou, dns){
	var relations = document.getElementsByName("relationDn_" + ou)
	for(var i=0; i<relations.length; i++){
		var key = relations[i].value.substring(relations[i].value.indexOf("=") + 1, relations[i].value.indexOf(","));
		if(dns == relations[i].value || dns.indexOf(relations[i].value) > -1){
			if(document.getElementById("divEnabled_" + key)){
				document.getElementById("divEnabled_" + key).style.display = "";
			}
			if(document.getElementById("divDisabled_" + key)){
				document.getElementById("divDisabled_" + key).style.display = "none";
			}
		}else{
			if(document.getElementById("divEnabled_" + key)){
				document.getElementById("divEnabled_" + key).style.display = "none";
			}
			if(document.getElementById("divDisabled_" + key)){
				document.getElementById("divDisabled_" + key).style.display = "";
			}
		}
	}
}
function questionGroupEdit(dn){
	nbgDialogPopup("questionGroupEdit.do?dn=" + encodeURIComponent(dn), "編輯題組");
}
function questionGroupSave(dn){
	var extra = document.getElementById("questionGroupExtra").value;
	var parentDn = document.getElementById("questionaryDn") ? document.getElementById("questionaryDn").value : document.getElementById("activityDn").value
	dojo.xhrPost({ 
		url: "questionGroupSave.do",
		content: {dn: dn, extra: extra, parentDn: parentDn},
		load: function(response, ioArgs) {
			nbgDialogClose();
			if(dijit.byId("divQuestionDisplay"))
				dijit.byId("divQuestionDisplay").refresh();
			if(dijit.byId("divRequestDisplay"))
				dijit.byId("divRequestDisplay").refresh();
		}
	});
}
function questionGroupDel(dn){
	if(confirm("確定要刪除？")){
		dojo.xhrPost({ 
			url: "questionGroupDel.do",
			content: {dn: dn},
			load: function(response, ioArgs) {
				if(dijit.byId("divQuestionDisplay"))
					dijit.byId("divQuestionDisplay").refresh();
				if(dijit.byId("divRequestDisplay"))
					dijit.byId("divRequestDisplay").refresh();
			}
		});
	}
}
function questionJoinGroupPop(dn){
	document.getElementById("groupQuestionDn").value = dn;
	dijit.byId('dialogQuestionGroup').titleNode.innerHTML = "請選擇欲加入的題組";
	dijit.byId('dialogQuestionGroup').show();
}
function questionJoinGroup(questionDn, groupDn, join){
	dojo.xhrPost({
		url: "questionJoinGroup.do",
		content: {questionDn: questionDn, groupDn: groupDn, join: join},
		load: function(response, ioArgs) {
			dijit.byId('dialogQuestionGroup').hide();
			if(dijit.byId("divQuestionDisplay"))
				dijit.byId("divQuestionDisplay").refresh();
			if(dijit.byId("divRequestDisplay"))
				dijit.byId("divRequestDisplay").refresh();
		}
	});
}
