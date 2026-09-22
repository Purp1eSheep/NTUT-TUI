//=======點選上方功能列之「組織通訊」=============
function orgtreeMain(){
	dojoAjaxHref("orgtreeMain.do");
}
//=======展開ORG tree============
function orgtreeNext(org_type, org_dn, level){
	var org_ou = org_dn.indexOf("=") > 0 && org_dn.indexOf(",") > 0 ? org_dn.substring(org_dn.indexOf("=") + 1, org_dn.indexOf(",")) : org_dn;
	var divSub = dijit.byId("org" + level);
	if(document.getElementById(org_type + "_" + org_ou).className == "eipOrgSubShow"){
		document.getElementById(org_type + "_" + org_ou).className = "eipOrgSubHide";
		if(document.getElementById("orgChkAll"+level)){
			document.getElementById("orgChkAll"+level).innerHTML = "【<a href=\"javascript:orgtreeChkNextAll('"+level+"','"+org_dn+"','true')\">以下全選</a>】";
		}
		//======若資料夾下無資料，則「顯示」下一層資料==========
		require(["dojo/ready", "dojox/layout/ContentPane"], function(ready, ContentPane){
			ready(function(){
				if(divSub){
					divSub.refresh();
				}else{
					var myContentPane = new ContentPane({style:"overflow:visible;"}, "org" + level);
					myContentPane.set("href", "orgtreeNext.do?orgType=" + org_type + "&orgDn="+encodeURIComponent(org_dn)+"&level="+level);
					myContentPane.on("downloadEnd", calInviteeHideGroupCheckbox);
				}
			});
		});
		if(document.getElementById("divTreeItem")){
			contactNext(org_type, "", org_dn);
		}
	}else{
		//======若資料夾下有資料，則「清空」資料==========
		divSub.destroyDescendants();
		document.getElementById(org_type + "_" + org_ou).className = "eipOrgSubShow";
		if(document.getElementById("orgChkAll"+level)){
			document.getElementById("orgChkAll"+level).innerHTML = "";
		}
	}
}
//=======點選ORG tree節點============
function orgtreeEntryFunction(org_type, org_name, org_dn, level, parent){
	var arrDn = org_dn.split(",");
	var arrId = arrDn[0].split("=");
	var org_id = arrId[1];

	var theDivEntry = document.getElementById("orgAct"+level).previousElementSibling;
	if(document.getElementById("orgAct"+level).innerHTML == ""){
		//======將其他節點訊息框關閉========
		var theElements = document.body.getElementsByClassName("orgtreeItemOption");
		for(var i=0;i<theElements.length;i++){
			if(theElements[i].id.indexOf("orgAct") == 0){
				if(theElements[i].innerHTML != ""){
					theElements[i].innerHTML = "";
					var theDivEntryTemp = document.getElementById(theElements[i].id).previousElementSibling;
					theDivEntryTemp.classList.remove("eipCover");
				}
			}
		}
		//=====反白======
		theDivEntry.classList.add("eipCover");
		//======若資料夾下無資料，則「顯示」下一層資料==========
		dojo.xhrPost({ 
			url: "orgtreeFunction.do",
			content: {orgType: org_type, orgDn: org_dn, level: level, parent: parent},
			load: function(response, ioArgs){
				var orgtreeContent = document.getElementById("orgAct"+level);
				orgtreeContent.innerHTML = response;
			}
		});
	}else{
		document.getElementById("orgAct"+level).innerHTML = "";
		theDivEntry.classList.remove("eipCover");
	}
}
//====顯示節點資料popup===========
function orgtreeEntryShow(entry_type, entry_dn){
	if(document.getElementById("dialogModal")){
		if($('#dialogModal').is(':visible')){
			dialogShow2("profileMain.do?entryType="+entry_type+"&entryDn="+encodeURIComponent(entry_dn), "");
		}else{
			dialogShow("profileMain.do?entryType="+entry_type+"&entryDn="+encodeURIComponent(entry_dn), "");
		}
	}else{
		eipDialogPopup("profileMain.do?entryType="+entry_type+"&entryDn="+encodeURIComponent(entry_dn), "查看資料");
	}
}
function orgtreeSubmit() {
	const submitFunction = document.getElementById("submitFunction").value;
	const submitParams = Array.from(document.getElementsByName("params")).map(e => e.value);
	window[submitFunction](...submitParams);
}
//-----------------------------好友清單-----------
//=====顯示「好友清單」=========
function friendList(){
	if(document.getElementById("divContact") != null){
		dijit.byId("divContact").set("href", "friendList.do?box="+document.getElementById("box").value);
	}else{
		dijit.byId("eipDialog").set("href", "friendList.do?box="+document.getElementById("box").value);
	}
	if(document.getElementById("friendAddAll")){
		document.getElementById("friendAddAll").style.display = "none";
		document.getElementById("friendMoveAll").style.display = "";
	}
	if(document.getElementById("friendGroupList")){
		document.getElementById("friendGroupList").style.display = "none";		
	}
}
//=====顯示「自訂群組」，只有桃市警在用=========
function customGroups(){
	var boxValue = document.getElementById("box").value;
	var excuteFunction = document.getElementById("excuteFunction").value;
	var submitFunction = document.getElementById("submitFunction").value;
	var param = "box="+boxValue+"&excuteFunction="+excuteFunction+"&submitFunction="+submitFunction;
	var url = "customGroups.do?" + param;
	if(document.getElementById("divContact") != null){
		dijit.byId("divContact").set("href",url);
	}else{
		dijit.byId("eipDialog").set("href",url);
	}
	if(document.getElementById("friendAddAll")){
		document.getElementById("friendAddAll").style.display = "none";
		document.getElementById("friendMoveAll").style.display = "none";
	}
	if(document.getElementById("friendGroupList")){
		document.getElementById("friendGroupList").style.display = "";		
	}
}
//=====顯示「我的組織」=========
function orgtreeList(){
	if(document.getElementById("divContact") != null){
		dijit.byId("divContact").set("href","orgtreeBox.do?box="+document.getElementById("box").value);
	}else{
		dijit.byId("eipDialog").set("href","orgtreeBox.do?box="+document.getElementById("box").value);
	}
	if(document.getElementById("friendAddAll")){
		document.getElementById("friendAddAll").style.display = "";
		document.getElementById("friendMoveAll").style.display = "none";
	}
	if(document.getElementById("friendGroupList")){
		document.getElementById("friendGroupList").style.display = "none";		
	}
}
function contactGroupEdit(dn){
	eipDialogPopup("contactGroupEdit.do?groupDn=" + encodeURIComponent(dn), "重新命名");
}
function contactGroupSave(dn, cn){
	var groupName = document.getElementById("contactGroupName" + cn).value;
	if(groupName == ""){
		alert("請輸入「群組名稱」。");
	}else{
		dojo.xhrPost({
			url: "contactGroupSave.do",
			content: {groupDn: dn, groupName: groupName},
			handleAs: "json",
			load: function(response, ioArgs){
				if(response.returnMsg != null && response.returnMsg != ""){
					alert(response.returnMsg);
				}
				if(response.success){
					if(dijit.byId("contactList")){
						eipDialogClose();
						dijit.byId("contactTree").refresh();
						dijit.byId("contactList").refresh();
					}else{
						friendList();
					}
				}
			}
		});
	}
}
function contactGroupDel(contactDn, contactName){
	if(confirm("確定將「" + contactName + "」自常用聯絡人中移除？")){
		dojo.xhrPost({
			url: "contactDel.do",
			content: {dn: contactDn},
			load: function(response, ioArgs){
				if(dijit.byId("contactList")){
					dijit.byId("contactTree").refresh();
					dijit.byId("contactList").refresh();
				}else{
					friendList();
				}
			}
		});
	}
}
function contactDel(contactDn, contactName){
	if(confirm("確定將「" + contactName + "」自常用聯絡人中移除？")){
		dojo.xhrPost({
			url: "contactDel.do",
			content: {dn: contactDn},
			load: function(response, ioArgs){
				if(dijit.byId("contactList")){
					dijit.byId("contactList").refresh();
				}else{
					friendList();
				}
			}
		});
	}
}
function contactGroupMemberRemove(memberDn, groupDn){
	dojo.xhrPost({
		url: "contactGroupSave.do",
		content: {memberDn: memberDn, groupDn: groupDn},
		handleAs: "json",
		load: function(response, ioArgs){
			if(response.returnMsg != null && response.returnMsg != ""){
				alert(response.returnMsg);
			}
			if(response.success){
				if(dijit.byId("contactList")){
					dijit.byId("contactList").refresh();
				}else{
					friendList();
				}
			}
		}
	});
}
function contactGroupList(){
	var dn = orgtreeChk();
	if(dn.length > 0){
		eipDialogPopup("contactGroup.do?dn=" + encodeURIComponent(dn) + "&mode=MOVE", "請選擇目的群組");
	}else{
		alert("未勾選任何項目");
	}
}
function contactGroup(dn, mode){
	eipDialogPopup("contactGroup.do?dn=" + encodeURIComponent(dn) + "&mode=" + mode, "請選擇目的群組");
}
function contactSave(contactDn, targetDn, mode){
	var id = contactDn.substring(contactDn.indexOf("=") + 1, contactDn.indexOf(","));
	var sourceDn = document.getElementById(id + "_parentDn").value;
	dojo.xhrPost({
		url: "contactSave.do",
		content: {contactDn: contactDn, sourceDn: sourceDn, targetDn: targetDn, mode: mode},
		handleAs: "json",
		load: function(response, ioArgs){
			if(response.returnMsg != null && response.returnMsg != ""){
				alert(response.returnMsg);
			}
			if(response.success){
				if(dijit.byId("contactList")){
					if(mode == "MOVE"){
						dijit.byId("contactList").refresh();
					}
				}else{
					friendList();
				}
				eipDialogClose();
			}
		}
	});
}
function contactMoveAll(contactDn, targetDn, mode){
	var dnArray = contactDn.split(";");
	var sourceDn = "";
	for(var i=0; i<dnArray.length; i++){
		var id = dnArray[i].substring(dnArray[i].indexOf("=") + 1, dnArray[i].indexOf(","));
		sourceDn += ";" + document.getElementById(id + "_parentDn").value;
	}
	dojo.xhrPost({
		url: "contactSave.do",
		content: {contactDn: contactDn, sourceDn: sourceDn.substring(1), targetDn: targetDn, mode: mode},
		handleAs: "json",
		load: function(response, ioArgs){
			if(response.returnMsg != null && response.returnMsg != ""){
				alert(response.returnMsg);
			}
			if(response.success){
				if(dijit.byId("contactList")){
					if(mode == "MOVE"){
						dijit.byId("contactList").refresh();
					}
				}else{
					friendList();
				}
				eipDialogClose();
			}
		}
	});
}
//=====加入好友清單=========
function friendAdd(friend_dn){
	var url="friendAdd.do";
	request_orgtree = createRequest();
	request_orgtree.onreadystatechange = showFriendAct;
	request_orgtree.open("POST",url,true);
	request_orgtree.setRequestHeader("Content-Type","application/x-www-form-urlencoded");
	request_orgtree.send("friendDn="+friend_dn);
}
function showFriendAct(){
	if(request_orgtree.readyState == 4){
		if(request_orgtree.status == 200){
			var response = request_orgtree.responseText;
			var param = response.split("/");
			var message = "";
			var sConfirm = "00";
			if(param[1] != null){
				if(param[1] == "ADD"){
					message = "新增完成。";
					sConfirm = "10";
				}else if(param[1] == "EXISTED"){
					message = "此人員已存在好友清單。";
				}else if(param[1] == "DEL"){
					message = "移除完成。";
					sConfirm = "01";
				}else if(param[1] == "MOV"){
					eipDialogClose();
					message = "搬移完成。";
					sConfirm = "01";
				}else if(param[1] == "GRP_ADD"){
					message = "群組新增完成。";
					sConfirm = "01";
				}else if(param[1] == "GRP_MDY"){
					message = "群組修改完成。";
					sConfirm = "01";
				}else if(param[1] == "GRP_EXISTED"){
					message = "此群組已存在好友清單。";
				}else if(param[1].indexOf("ERR_GRP") == 0){
					message = "不得勾選群組，請重新選取。"
				}else if(param[1] == "ALLOW"){
					message = "已與「"+param[2]+"」互為好友。";
					sConfirm = "01";
				}else if(param[1] == "REJECT"){
					message = "已拒絕「"+param[2]+"」互為好友。";
					sConfirm = "01";
				}
				if(sConfirm == "10"){
					if(confirm(message + "\n是否前往好友清單？")){
						//===重新顯示好友清單======
						friendList();
					}
				}else if(sConfirm == "01"){
					alert(message);
					//===重新顯示好友清單======
					friendList();
				}else{
					alert(message);
				}
			}
		}else{
			showErrorMsg("FriendAct", request_orgtree.status);
		}
	}
}
//=====自好友清單移除=========
function friendDel(friend_dn,friend_name){
	if(confirm("確定將「"+friend_name+"」自好友清單中移除？")){
		var url = "friendDel.do";
		request_orgtree = createRequest();
		request_orgtree.onreadystatechange = showFriendAct;
		request_orgtree.open("POST",url,true);
		request_orgtree.setRequestHeader("Content-Type","application/x-www-form-urlencoded");
		request_orgtree.send("friendDn="+friend_dn);
	}
}
//=====允許對方互為好友=========
function friendAllow(friend_dn,friend_name){
	if(confirm("確定將「"+friend_name+"」加入好友清單？")){
		var url = "friendAllow.do";
		request_orgtree = createRequest();
		request_orgtree.onreadystatechange = showFriendAct;
		request_orgtree.open("POST",url,true);
		request_orgtree.setRequestHeader("Content-Type","application/x-www-form-urlencoded");
		request_orgtree.send("friendDn="+friend_dn);
	}
}
//=====拒絕對方互為好友=========
function friendReject(friend_dn,friend_name){
	if(confirm("確定拒絕「"+friend_name+"」加入好友清單？")){
		var url = "friendReject.do";
		request_orgtree = createRequest();
		request_orgtree.onreadystatechange = showFriendAct;
		request_orgtree.open("POST",url,true);
		request_orgtree.setRequestHeader("Content-Type","application/x-www-form-urlencoded");
		request_orgtree.send("friendDn="+friend_dn);
	}
}
//=======組織搜尋============
function orgtreeSearchForm(){
	document.getElementById("divSearchForm").style.display = "";
	dijit.byId("divSearchForm").set("href", "orgtreeSearchForm.do");
}
//=======組織搜尋============
function orgtreeSearch(){
	var param = "searchKeyword=" + encodeURIComponent(document.getElementById("searchKeyword").value);
	var searchType = document.getElementById("divSearchForm") ? document.getElementById("divSearchForm").querySelector("#searchType") : null;
	if(searchType != null)
		param += "&searchType=" + searchType.value;
	var url = "orgtreeSearch.do?" + param;
	if(document.getElementById("orgtreeSearchButton"))
		document.getElementById("orgtreeSearchButton").disabled = true;
	dijit.byId("divOrgtree").set("href", url);
}
//=======確定新增好友群組============
function friendOuAdd(){
	var theDesc = document.getElementById("friendOuDescription").value;
	if(theDesc == ""){
		alert("請輸入「群組名稱」。");
	}else{
		var url = "friendOuAdd.do";
		request_orgtree = createRequest();
		request_orgtree.onreadystatechange = showFriendAct;
		request_orgtree.open("POST",url,true);
		request_orgtree.setRequestHeader("Content-Type","application/x-www-form-urlencoded");
		request_orgtree.send("friendOuDescription="+theDesc);
	}
}
/*function friendOuAdd(){
	var groupName = document.getElementById("friendOuDescription").value;
	if(groupName == ""){
		alert("請輸入「群組名稱」。");
	}else{
		dojo.xhrPost({
			url: "contactGroupSave.do",
			content: {groupName: groupName},
			handleAs: "json",
			load: function(response, ioArgs){
				if(response.returnMsg != null && response.returnMsg != ""){
					alert(response.returnMsg);
				}
				if(response.success){
					friendList();
				}
			}
		});
	}
}*/
//===點選單位，顯示其節點與下一層====
function orgtreeBaseAndNext(orgDn){
	var divSub = dijit.byId("divOrgtree");
	dojo.require("dojox.encoding.crypto.Blowfish");
	require(["dojo/ready", "dojox/layout/ContentPane"], function(ready, ContentPane){
		ready(function(){
			if(divSub){
				console.log("divOrgtree is exist");
				divSub.setHref("orgtreeBaseAndNext.do?orgDn="+encodeURIComponent(orgDn));
			}else{
				console.log("divOrgtree is not exist");
				var myContentPane = new ContentPane({
				    style:"min-width:320px; max-height:200px; _height:expression(this.scrollHeight > 200 ? '200px' : 'auto'); overflow:auto;"
				}, "divOrgtree");
				myContentPane.setHref("orgtreeBaseAndNext.do?orgDn="+encodeURIComponent(orgDn));
				myContentPane.on("downloadEnd", calInviteeHideGroupCheckbox);
			}
		});
	});
}
//=======修改好友群組============
function friendOuMdyForm(dn, level){
	dojo.xhrPost({
		url: "friendOuMdyForm.do",
		content: {friendOuDn: dn, level: level},
		load: function(response, ioArgs){
			document.getElementById("orgEntry"+level).innerHTML = response;
			document.getElementById("orgAct"+level).innerHTML = "";
		}
	});
}
//=======確定修改好友群組============
function friendOuMdy(friend_dn,friend_ou){
	var theDesc = document.getElementById("friendOuDescription-"+friend_ou).value;
	if(theDesc == ""){
		alert("請輸入「群組名稱」。");
	}else{
		var url = "friendOuMdy.do";
		request_orgtree = createRequest();
		request_orgtree.onreadystatechange = showFriendAct;
		request_orgtree.open("POST",url,true);
		request_orgtree.setRequestHeader("Content-Type","application/x-www-form-urlencoded");
		request_orgtree.send("friendOuDn="+friend_dn+"&friendOuDescription="+theDesc);
	}
}
//=======取消修改好友群組============
function friendOuMdyClose(friend_dn,friend_desc,level){
	var orgtreeContent = document.getElementById("orgEntry"+level);
	orgtreeContent.innerHTML = "&nbsp;<a href=javascript:orgtreeEntryFunction('OU','"+friend_desc+"','"+friend_dn+"','"+level+"')>"+friend_desc+"</a>&nbsp;";
}
//=======點選一人，搬移至其他群組============
function friendMoveForm(friend_dn,level){
	var url = "friendMoveForm.do";
	request_orgtree = createRequest();
	request_orgtree.onreadystatechange = showFriendMoveForm;
	request_orgtree.open("POST",url,true);
	request_orgtree.setRequestHeader("Content-Type","application/x-www-form-urlencoded");
	request_orgtree.send("friendOuDn="+friend_dn+"&level="+level);
}
function showFriendMoveForm(){
	if(request_orgtree.readyState == 4){
		if(request_orgtree.status == 200){
			var response = request_orgtree.responseText;
			//alert(response);
			var param = response.split("/*");
			//====param[1]:ou；param[2]:頁面==========
			var orgtreeContent = document.getElementById("orgAct"+param[1]);
			orgtreeContent.innerHTML=param[2];
		}else{
			showErrorMsg("friendMoveForm.do", request_orgtree.status);
		}
	}
}
//=======勾選多人，搬移至其他群組============
function friendMoveAllForm(){
	var theDns = orgtreeChk();
	if(theDns.length > 0){
		eipDialogPopup("friendMoveForm.do?friendOuDn="+theDns, "搬移至其他群組");
	}else{
		alert("未勾選任何項目");
	}
}
//=======確定搬移============
function friendMove(friend_dn,parent_dn,parent_desc){
	friend_dn = friend_dn.toLowerCase();
	parent_dn = parent_dn.toLowerCase();

	var iIndex = friend_dn.indexOf(",");
	var old_parent_dn = friend_dn.substring(iIndex+1);

	if(old_parent_dn != parent_dn){
		if(confirm("是否確定搬移至「"+parent_desc+"」？")){
			var url = "friendMove.do";
			request_orgtree = createRequest();
			request_orgtree.onreadystatechange = showFriendAct;
			request_orgtree.open("POST",url,true);
			request_orgtree.setRequestHeader("Content-Type","application/x-www-form-urlencoded");
			request_orgtree.send("friendDn="+friend_dn+"&parentDn="+parent_dn);
		}
	}else{
		alert("目前已在「"+parent_desc+"」群組。");
	}
}
//=====修改狀態=======
function orgtreeStateChange(state){
	dojo.xhrPost({ 
		url: "orgtreeStateChange.do",
		content: {myState: state},
		load: function(response, ioArgs) {
			var personTemp = document.getElementById("orgPerson-"+response);
			//document.getElementById("span_on").style.border = "";
			//document.getElementById("span_busy").style.border = "";
			//document.getElementById("span_off").style.border = "";
			//document.getElementById("span_"+state).style.border = "2px dashed red";
			if(personTemp != null){
				var treeImgPath = getTreeImgPath();
				personTemp.src = treeImgPath + "person_"+state+".png";
			}
		}
	});
}
//========組織匯出人員檔案=============
function orgStaffsDownload(){
	var url = "orgStaffsDownload.do";
	request_portal = createRequest();
	request_portal.onreadystatechange = showOrgStaffsDownload;
	request_portal.open("POST",url,true);
	request_portal.setRequestHeader("Content-Type","application/x-www-form-urlencoded");
	request_portal.send(null);
}
function showOrgStaffsDownload(){
	if(request_portal.readyState == 4){
		if(request_portal.status == 200){
			var response = request_portal.responseText;
			document.getElementById("floatingBoxParentContainer").innerHTML = response;
		}else{
			showErrorMsg("orgStaffsDownload.do", request_portal.status);
		}
	}
}
function orgDeptInfo(org_type,org_name,org_dn){
	if(org_type == "PERSON"){
		alert("選擇請以「單位」為主。");
	}else{
		closeWindow(1);
		document.getElementById("orgDeptDn").value = org_dn;
		document.getElementById("orgDeptName").value = org_name;
	}
}
function orgStaffsFileDownload(){
	var dn = document.getElementById("orgDeptDn").value;
	location.href="orgStaffsFileDownload.do?Dn="+dn;
}
//--------------------------------------------線上清單-----------
//=====顯示「線上清單」=========
function onlineList(){
	var url="onlineList.do";
	if(document.getElementById("divContact") != null){
		dijit.byId("divContact").set("href",url);
	}else{
		dijit.byId("eipDialog").set("href",url);
	}
	document.getElementById("friendAddAll").style.display = "none";
	document.getElementById("friendMoveAll").style.display = "";
}
//====勾選多人傳送待辦事項======
function orgtreeSendTask(){
	var theDns = orgtreeChk();
	//alert("theDns..."+theDns);
	if(theDns==""){
		//從組織通訊需先勾選對象
		alert("請先勾選傳遞對象。");
	}else{
		taskEdit(theDns);
	}
}
//====勾選多人加入好友清單======
function orgtreeFriendAdd(){
	var theDns = orgtreeChk();
	if(theDns==""){
		//從組織通訊需先勾選對象
		alert("請先勾選對象。");
	}else{
		friendAdd(theDns);
	}
}
//====檢查勾選對象======
function orgtreeChk(){
	var theOrgChks = document.getElementsByName("orgChk");
	var theDns = "";
	for(i=0;i<theOrgChks.length;i++){
		var orgChkTemp = theOrgChks[i];
		if(orgChkTemp.checked){
			if(theDns == ""){
				theDns += orgChkTemp.value;
			}else{
				theDns += ";" + orgChkTemp.value;
			}
		}
	}
	return theDns;
}
function orgtreeCheckAll(){
	if(document.getElementById("orgCheckAll").checked){
		document.getElementsByName("orgChk").forEach(function(item){
			item.checked = true;
		});
		document.getElementById("orgCheckAll").parentNode.nextElementSibling.textContent = "以下取消";
	}else{
		document.getElementsByName("orgChk").forEach(function(item){
			item.checked = false;
		});
		document.getElementById("orgCheckAll").parentNode.nextElementSibling.textContent = "以下全選";
	}
}
function orgtreeCheckSubDept(isChecked){
	var mainContainerNode = document.getElementById("divOrgtree");
	if(isChecked){
		mainContainerNode.querySelectorAll("input[type=checkbox].isOu").forEach(function(item){
			item.checked = true;
		});
		document.getElementById("subDeptCheckAll").innerHTML = "<a href=\"javascript:orgtreeCheckSubDept(false)\" style=\"text-decoration:none;\">取消單位全選</a>";
	}else{
		mainContainerNode.querySelectorAll("input[type=checkbox].isOu").forEach(function(item){
			item.checked = false;
		});
		document.getElementById("subDeptCheckAll").innerHTML = "<a href=\"javascript:orgtreeCheckSubDept(true)\" style=\"text-decoration:none;\">以下單位全選</a>";
	}
}
function orgtreeCheckSubUser(isChecked){
	var mainContainerNode = document.getElementById("divOrgtree");
	if(isChecked){
		mainContainerNode.querySelectorAll("input[type=checkbox].isPerson").forEach(function(item){
			item.checked = true;
		});
		document.getElementById("subDeptCheckAll").innerHTML = "<a href=\"javascript:orgtreeCheckSubUser(false)\" style=\"text-decoration:none;\">取消人員全選</a>";
	}else{
		mainContainerNode.querySelectorAll("input[type=checkbox].isPerson").forEach(function(item){
			item.checked = false;
		});
		document.getElementById("subDeptCheckAll").innerHTML = "<a href=\"javascript:orgtreeCheckSubUser(true)\" style=\"text-decoration:none;\">以下人員全選</a>";
	}
}
//======選取群組節點以下全部==========
function orgtreeChkNextAll(level, org_dn, org_chk){
	var mainContainerNode = document.getElementById("org" + level);
	if(org_chk == "true"){
		mainContainerNode.querySelectorAll(".orgtreeItemCheckbox > input[type=checkbox]").forEach(function(item){
			item.checked = true;
		});
		document.getElementById("orgChkAll"+level).innerHTML = "【<a href=\"javascript:orgtreeChkNextAll('"+level+"','"+org_dn+"','false')\">以下取消</a>】";
	}else{
		mainContainerNode.querySelectorAll(".orgtreeItemCheckbox > input[type=checkbox]").forEach(function(item){
			item.checked = false;
		});
		document.getElementById("orgChkAll"+level).innerHTML = "【<a href=\"javascript:orgtreeChkNextAll('"+level+"','"+org_dn+"','true')\">以下全選</a>】";
	}
}
function orgtreeTabFriendColor(type){
	var theTab = document.getElementById("orgtreeTabFriend");
	if(type == 1){
		//=====滑鼠移上去=====
		theTab.className = "eipPageCloseHover";
	}else if(type == 0){
		//=====滑鼠移出去=====
		theTab.className = "eipPageClose";
	}
}
function orgtreeTabOrgColor(type){
	var theTab = document.getElementById("orgtreeTabOrg");
	if(type == 1){
		//=====滑鼠移上去=====
		theTab.className = "eipPageCloseHover";
	}else if(type == 0){
		//=====滑鼠移出去=====
		theTab.className = "eipPageClose";
	}
}
function popOrgTree(id,script_function,x,y){
	document.getElementById(id).blur();
	popupOrg('orgtreePopup.do', script_function, 300, mousex-x, mousey-y);
}
//=====chk組織樹之勾選人員ver3=======
function orgtreeChkAll3(){
	var theOrgChk = document.getElementsByName("orgChk");
	var theDns = "";
	for(i=0;i<theOrgChk.length;i++){
		if(theOrgChk[i].checked){
			if(theDns == "")
				theDns += theOrgChk[i].value;
			else
				theDns += ";" + theOrgChk[i].value;
		}
	}
	if(theDns == ""){
		alert("尚未勾選。");
		return false;
	}else
		return theDns;
}
//====好友群組以下全選======
function friendChkAll(lvFirst,isChk){
	var orgChks = document.getElementsByName("orgChk");
	for(i=0;i<orgChks.length;i++){
		//alert(orgChks[i].id);
		if(orgChks[i].id.indexOf("friendChk_"+lvFirst+"_") == 0){
			if(isChk)
				orgChks[i].checked = true;
			else
				orgChks[i].checked = false;
		}
	}
	var theFriendOu = document.getElementById("orgtreeFriendOu_"+lvFirst);
	if(isChk)
		theFriendOu.innerHTML = "<a href=javascript:friendChkAll('"+lvFirst+"',false)>以下取消</a>";
	else
		theFriendOu.innerHTML = "<a href=javascript:friendChkAll('"+lvFirst+"',true)>以下全選</a>";
}
//====自訂常用好友群組======
function friendGroupList(){
	dojoAjaxHref("friendGroupList.do");
}
function friendGroupForm(dn){
	eipDialogPopup("friendGroupForm.do?dn="+dn, "新增/編輯群組");
}
function friendGroupSave(){
	var theForm = document.getElementById("friendGroupForm");
	dojo.xhrPost({
		url: "friendGroupSave.do",
		form: theForm,
		load: function(response, ioArgs) {			
			eipDialogClose();
			friendGroupList();			
		}
	});
}
function friendGroupDel(dn){
	if(confirm("確定要刪除？")){
		dojo.xhrPost({ 
			url: "friendGroupDel.do",
			content: {dn: dn},
			load: function(response, ioArgs){
				friendGroupList();				
			}
		});
	}
}
function friendGroupSelect(dn){
	eipDialogPopup("friendGroupMemberTree.do?params=" + encodeURIComponent(dn),"選擇群組人員");
}
function friendGroupMemberAdd(dn) {	
	var theDns = orgtreeChkAll3();
	if (theDns){
		dojo.xhrPost({ 
			url: "friendGroupMemberAdd.do",
			content: {theDns: theDns, dn: dn},
			load: function(response, ioArgs){
				eipDialogClose();
				friendGroupList();				
			}
		});		
	}
}
function friendGroupMemberRemove(dn,removeMember){
	if(confirm("確定要刪除？")){
		dojo.xhrPost({ 
			url: "friendGroupMemberRemove.do",
			content: {dn: dn, removeMember: removeMember},
			load: function(response, ioArgs){				
				friendGroupList();				
			}
		});
	}
}

/*=============================新版orgtreeBox使用================================*/
function recipientSelectAllCheck(dom){
	if(dom.checked){
		document.getElementById("divOrgtree").querySelectorAll("input[type=checkbox]").forEach(function(item){
			item.checked = true;
		});
	}else{
		document.getElementById("divOrgtree").querySelectorAll("input[type=checkbox]").forEach(function(item){
			item.checked = false;
		});
	}
}
function eip5RecipientSub(dn,submitFunction,excuteFunction,url){
	if(document.getElementById("recipientSelectAll"))
		document.getElementById("recipientSelectAll").checked = false;
	let box = document.getElementById("box") ? document.getElementById("box").value : "";
	let scb = document.getElementById("scb") ? document.getElementById("scb").value : "";
	dijit.byId("orgtreeBoxContentsDiv").set("href", url+".do?box="+box+"&scb="+scb+"&excuteFunction="+excuteFunction+"&submitFunction="+submitFunction+"&initDeptDn=" + encodeURIComponent(dn));
}
function eip5OrgtreeSearch(){
	var param = "";
	param += "searchKeyword=" + encodeURIComponent(document.getElementById("searchKeyword").value);
	var searchType = document.getElementById("divSearchForm") ? document.getElementById("divSearchForm").querySelector("#searchType") : null;
	if(searchType != null)
		param += "&searchType=" + searchType.value;
	
	if($('body').find('#folderAciADMIN').length>0 || $('body').find('#folderAciREAD').length>0){
		param += "&efolderAuth=yes"
	}
	var url = "orgtreeSearch.do?" + param;
	if(document.getElementById("orgtreeSearchButton"))
		document.getElementById("orgtreeSearchButton").disabled = true;
	dijit.byId("divOrgtree").set("href", url);
	document.getElementById("backToSelector").style.display = "";
	document.getElementById("recipientSource").style.display = "none";
	document.getElementById("orgtreeBreadcrumb").style.display = "none";
}
function orgtreeEntryShowTask5(entry_type, entry_dn){
	if(document.getElementById("dialogModal")){
		dialogShow("profileMain.do?entryType="+entry_type+"&entryDn="+encodeURIComponent(entry_dn), "", "modal-dialog-centered");
	}else{
		eipDialogPopup("profileMain.do?entryType="+entry_type+"&entryDn="+encodeURIComponent(entry_dn), "查看資料");
	}
}

function orgTreeHover(dom, status){
	let mailBtn = dom.querySelector('button[name=nextBtn]');
	if(status){
		if(mailBtn.style.display=='none'){
			mailBtn.style.display='';
		}else{
			return
		}
	} else{
		if(mailBtn.style.display=='none'){
			return
		}else{
			mailBtn.style.display='none';
		}
	}
}