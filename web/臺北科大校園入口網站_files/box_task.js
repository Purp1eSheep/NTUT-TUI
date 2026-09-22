//=====點選上方功能列「待辦事項」==========
function taskMain(){
	dojoAjaxHref("taskMain.do");
	destroyDojoObject("divTaskContent");
}
//====待辦事項類別管理========
function taskTypeMgr(){
	dojoAjaxHref("taskTypeManager.do");
}
//====顯示新增介面====
function taskEdit(key){
	// 20200611，增加判斷是從組織通訊或待辦事項進行新增
	//alert(document.getElementById("divContact"));
	var fromTask = 1;
	if(document.getElementById("divContact"))
		fromTask = 0;
	//alert(fromTask);
	if(isNaN(key)){
		//alert("1."+key);
		var creator = document.getElementById("taskTypeCreator") ? document.getElementById("taskTypeCreator").value : "";
		var taskAddMgs = (document.getElementById("taskAddMgs") == null) ? "新增待辦事項" : document.getElementById("taskAddMgs").value;
		nbgDialogPopup("taskEdit.do?fromTask="+fromTask+"&targetDn=" + encodeURIComponent(key) + "&creator=" + encodeURIComponent(creator), taskAddMgs);
	}else{
		//alert("2."+key);
		var taskMdyMgs = (document.getElementById("taskMdyMgs") == null) ? "修改待辦事項" : document.getElementById("taskMdyMgs").value;
		nbgDialogPopup("taskEdit.do?fromTask="+fromTask+"&id=" + key, taskMdyMgs);
	}
}
//====選擇被邀請人====
function taskTargetForm(subject){
	if (document.getElementById("currentProjectDn")) {
		var pmsDn = document.getElementById("currentProjectDn").value;
		eipDialogPopup("orgtreePms.do?box=dialog&submitFunction=taskTargetAdd()&initDn=" + pmsDn, "<span style='font-size:11pt'>" + subject + "</span>");
	} else {
		if (location.href.indexOf('cloudPortal.do')!==-1) {
			dialogShow("taskTargetTree.do", "新增人員");
			return;
		}
		eipDialogPopup("taskTargetTree.do", "<span style='font-size:11pt'>" + subject + "</span>");
	}
}
//====新增被邀請人====
function taskTargetAdd(){
	$('body').find('.modal').hide()
	var orgCb = document.getElementsByName("orgChk");
	var shtml = "";
	if (location.href.indexOf('cloudPortal.do') !== -1) {
		for (var i = 0; i < orgCb.length; i++) {
			if (orgCb[i].checked) {
				var dn = orgCb[i].value.escape();
				if (document.getElementById("divTaskTarget").innerHTML.indexOf(dn) < 0) {
					//var target = document.getElementById(orgCb[i].value).value;
					var target = $(orgCb[i]).data('show');
					if (location.href.indexOf('cloudPortal.do')!==-1) {
						shtml += '<div class="grey-box my-1 me-2" id="divTaskTarget_' + orgCb[i].value + '">'
                        shtml += '<div class="photo-img">'
                        shtml += '<img src="images/portal/images/group2.svg" alt="">'
                        shtml += '</div>'
                        shtml += '<div class="text-ellipsis -webkit-text-ellipsis align-middle mx-2">'
                        shtml += target
                        shtml += '</div>'
                        shtml += '<button type="button" class="ms-auto btn-close btn-close-rounded" onclick="taskTargetDel(\'' + orgCb[i].value + '\')">'
                        shtml += '<input type="hidden" name="targetDn" value="' + orgCb[i].value + '"/>'
                        shtml += '</button>'
                        shtml += '</div>'
					} else {
						shtml += "<button type=\"button\" id=\"divTaskTarget_" + orgCb[i].value + "\" onClick=\"taskTargetDel('" + orgCb[i].value + "')\" class=\"eipUserBtn\"" + (orgCb[i].className == "isGroup" ? "style=\"background:url('images/tree/group.png') no-repeat 5px 50%/18px 18px;\"" : "") + ">" + target + "<img src=\"images/delete.gif\" style=\"position:absolute; top:5px; right:5px;\">";
						shtml += "<input type=\"hidden\" name=\"targetDn\" value=\"" + orgCb[i].value + "\"></button>";
					}
				}
			}
		}
	} else {
		for (var i = 0; i < orgCb.length; i++) {
			if (orgCb[i].checked) {
				var dn = orgCb[i].value.escape();
				if (document.getElementById("divTaskTarget").innerHTML.indexOf(dn) < 0) {
					var target = document.getElementById(orgCb[i].value).value;
					shtml += "<button type=\"button\" id=\"divTaskTarget_" + orgCb[i].value + "\" onClick=\"taskTargetDel('" + orgCb[i].value + "')\" class=\"eipUserBtn\"" + (orgCb[i].className == "isGroup" ? "style=\"background:url('images/tree/group.png') no-repeat 5px 50%/18px 18px;\"" : "") + ">" + target + "<img src=\"images/delete.gif\" style=\"position:absolute; top:5px; right:5px;\">";
					shtml += "<input type=\"hidden\" name=\"targetDn\" value=\"" + orgCb[i].value + "\"></button>";
				}
			}
		}
	}
	document.getElementById("divTaskTarget").innerHTML += shtml;
	eipDialogClose();
}
//====刪除被邀請人====
function taskTargetDel(dn){
	var domParent = document.getElementById("divTaskTarget");
	var domChild = document.getElementById("divTaskTarget_" + dn);
	domParent.removeChild(domChild);
}
//=====開啟視窗顯示待辦事項內容=======
function taskShow(id) {
	if (location.href.indexOf('cloudPortal.do')!==-1||location.href.indexOf('cloudPortal.do')!==-1) {
		if (id === null || id === '') {
			taskMain()
			return
		}
		dojoAjaxHref("task5Show.do?id=" + id, "mainTaskContent")
		showMain()
	} else {
		var taskContentMgs = (document.getElementById("taskContentMgs") == null) ? "待辦事項內容" : document.getElementById("taskContentMgs").value;
		nbgDialogPopup("taskShow.do?id=" + id, taskContentMgs);
	}
}
//=====確定新增修改=======
function taskSave(id){
	var subject = document.getElementById("taskSubject");
	if(subject.value.replace(/[\s　]+/g, "")==''){
		alert("主旨欄不能空白");
		subject.focus();
	}else{
		document.getElementById("divTaskBtn").style.display = "none";
		document.getElementById("divTaskMsg").style.display = "";
		document.getElementById("taskDeadline").value = document.getElementById("dojoDate").value + " " + document.getElementById("dojoTime").value;
		dojo.xhrPost({ 
			url: "taskSave.do",
			form: "taskEditForm",
			content: {id: id},
			load: function(response, ioArgs){
				if(isNaN(response)){
					nbgDialogClose();
					alert(response);
					taskRefresh();
				}else{
					alert("選了太多傳送對象，超過系統限制「" + response + "」");
				}
			}
		});
	}
}
function taskStatusMdy(id){
	dojo.xhrPost({ 
		url: "taskSave.do",
		form: "taskForm",
		content: {id: id},
		load: function(response, ioArgs){
			nbgDialogClose();
			alert(response);
			taskRefresh();
		}
	});
}
//====刪除========
function taskDel(id){
	var delChkMgs = (document.getElementById("delChkMgs") == null) ? "確定要刪除？" : document.getElementById("delChkMgs").value;

	if(confirm(delChkMgs)){
		dojo.xhrPost({ 
			url: "taskDel.do",
			content: {id: id},
			load: function(response, ioArgs){
				nbgDialogClose();
				closeWindow(1);
				taskRefresh();
			}
		});
	}
}
//====待辦事項重整====
function taskRefresh(){
	if(document.getElementById("divTaskContent") == null){
		if(dijit.byId("div_taskContent")){
			dijit.byId("div_taskContent").set("href", "taskBox.do");
			if(dijit.byId("divTaskCount"))
				dijit.byId("divTaskCount").refresh();
		}else if(document.getElementById("frameStandtask")){
			frameStandTemp = document.getElementById("frameStandtask");
			frameStandTemp.src = "taskBox.do";
		}
	}else{
		taskList(document.getElementById('keyCheck').value);
	}
}
// 開啟雲端硬碟
function taskEfolderForm(){
	eipDialogPopup("taskEfolderForm.do", "從雲端硬碟挑選");
}
function taskEfolderList(efolderDn){
	eipDialogPopup("taskEfolderList.do?efolderDn="+efolderDn, "請選擇附檔");
}
// 勾選附檔確定
function taskEfolderChk(){
	var theForm = document.formTaskEfolder;
	var theChks = theForm.chkTaskEfolder;
	var isChked = false;
	var theHtml = "";
	if(theChks){
		if(theChks.length){
			for(i=0;i<theChks.length;i++){
				if(theChks[i].checked){
					isChked = true;
					var arr = theChks[i].value.split(";");
					theHtml += taskEfolderHtml(arr[0],arr[1],arr[2],arr[3]);
				}
			}
		}else{
			if(theChks.checked){
				isChked = true;
				var arr = theChks.value.split(";");
				theHtml += taskEfolderHtml(arr[0],arr[1],arr[2],arr[3]);
			}
		}
	}
	if(!isChked){
		alert("尚未勾選附檔。");
	}else{
		//alert(2);
		document.getElementById("divTaskEfolder").innerHTML += theHtml;
		eipDialogClose();
	}
}
// 刪除附檔
function taskEfolderDel(realName, fileName){
	if(confirm("確定刪除附檔「" + fileName  +"」？")){
		document.getElementById("divTaskEfolder").removeChild(document.getElementById(realName));
	}
}
//刪除附檔
function taskEfolderHtml(fileName, realName, path, dn){
	var theHtml = "<div id='" + realName + "' style='width:100%; text-align:left; float:left;'>";
	theHtml += "<a href=\"javascript:efolderFileDownloadCheck('" + dn + "')\">" + fileName + "</a>";
	theHtml += "<input type='hidden' name='taskEfolderDn' value='" + dn + "'>";
	theHtml += "<a href=\"javascript:taskEfolderDel('" + realName + "','" + fileName + "')\" class=\"eipDropIcon eipIcon\" style=\"float:right;\" title=\"刪除「" + fileName + "」\"></a>";
	theHtml += "</div>";
	return theHtml;
}