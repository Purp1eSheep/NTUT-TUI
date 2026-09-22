// ====FTP檔案管理======
function ftpIndex() {
	var thetime = (new Date()).getTime();
	dojoAjaxHref("ftpIndex.do?thetime=" + thetime);
}
//====FTP清單====
function ftpList(ftpPath){
	document.getElementById("oldFtpPath").value = ftpPath;
	dijit.byId("divFtpList").set("href", "ftpList.do?ftpPath="+encodeURIComponent(ftpPath));
}
function ftpFolderNext(ftpPath){
	dojo.xhrPost({
		url: "ftpFolderNext.do",
		content: {ftpPath: ftpPath},
		load: function(response, ioArgs) {
			if(response.replace(/[\s　]+/g, "") == ""){
				alert("抱歉！資料夾已不存在...");
			}else{
				var img = document.getElementById("img_"+ftpPath);
				var con = document.getElementById("div_"+ftpPath);
				if(con.innerHTML.replace(/[\s　]+/g, "") == ""){
					if(img)
						img.src = img.src.replace("_right", "_down");
					con.innerHTML = response;
				}else{
					if(img)
						img.src = img.src.replace("_down", "_right");
					con.innerHTML = "";
				}
			}
		}
	});
}
function ftpFolderNextPop(path, cut){
	dojo.xhrPost({
		url: "ftpFolderNext.do",
		content: {ftpPath: path, cut: cut},
		load: function(response, ioArgs) {
			if(response.replace(/[\s　]+/g, "") == ""){
				alert("抱歉！資料夾已不存在...");
			}else{
				var img = document.getElementById("popImg_"+path);
				var con = document.getElementById("popDiv_"+path);
				if(con.innerHTML.replace(/[\s　]+/g, "") == ""){
					if(img)
						img.src = img.src.replace("_right", "_down");
					con.innerHTML = response;
				}else{
					if(img)
						img.src = img.src.replace("_down", "_right");
					con.innerHTML = "";
				}
			}
		}
	});
}
function eFolderNextPop(dn, cut){
	dojo.xhrPost({
		url: "ftpFolderNext.do",
		content: {eFolderDn: dn, cut: cut},
		load: function(response, ioArgs) {
			if(response.replace(/[\s　]+/g, "") == ""){
				alert("抱歉！資料夾已不存在...");
			}else{
				var img = document.getElementById("popImg_"+dn);
				var con = document.getElementById("popDiv_"+dn);
				if(con.innerHTML.replace(/[\s　]+/g, "") == ""){
					if(img)
						img.src = img.src.replace("_right", "_down");
					con.innerHTML = response;
				}else{
					if(img)
						img.src = img.src.replace("_down", "_right");
					con.innerHTML = "";
				}
			}
		}
	});
}
function ftpListOption(index, path, name){
	var tr = document.getElementById("ftpOption"+index);
	if(tr.style.display == "none"){
		var theElements = document.body.getElementsByTagName("tr");
		for(var i=0;i<theElements.length;i++){
			if(theElements[i].id.indexOf("ftpOption") == 0){
				theElements[i].style.display = "none";
			}
		}
		document.getElementById("ftpMenu").url = path;
		document.getElementById("ftpMenu").title = name;
		tr.style.display = "";
	}else{
		tr.style.display = "none";
	}
}
//====檔案搜尋====
function ftpSearchForm(path){
	eipDialogPopup("ftpSearchForm.do?path="+encodeURIComponent(path), "檔案搜尋");
}
function ftpSearch(){
	dijit.byId('divFtpList').set("href", "ftpList.do?"+dojo.formToQuery("ftpSearchForm"));
	eipDialogClose();
}
//====新增資料夾====
function ftpFolderAddForm(path){
	if(path == ''){
		alert("抱歉！總檔案數已達上限。");
	}else{
		eipDialogPopup("ftpFileEditForm.do?path="+encodeURIComponent(path), "新增資料夾");
	}
}
function ftpFolderAdd(path){
	dojo.xhrPost({
		url: "ftpFolderAdd.do",
		form: "ftpFileEditForm",
		load: function(response, ioArgs){
			alert(response);
			if(document.getElementById("div_"+path) && document.getElementById("div_"+path).innerHTML.replace(/[\s　]+/g, "") != ""){
				document.getElementById("div_"+path).innerHTML = "";
				document.getElementById(path+"Next").click();
			}
			ftpList(path);
			eipDialogClose();
		}
	});
}
//====顯示上傳介面====
function ftpUploadForm(path){
	var ftpPath = (path == '') ? document.getElementById("ftpMenu").url : path;
	eipDialogPopup("ftpUploadForm.do?otherParam="+encodeURIComponent(ftpPath), "上傳檔案");
}
function ftpDownload(){
	var path = document.getElementById("ftpMenu").url;
	var name = document.getElementById("ftpMenu").title;
	eipFileDownload(name, name, path+"/");
}
function ftpFolderPopup(cut){
	var path = document.getElementById("ftpMenu").url;
	var name = document.getElementById("ftpMenu").title;
	if(name != '')
		path = path + "/" + name;
	eipDialogPopup("ftpFolderPopup.do?src="+encodeURIComponent(path)+"&cut="+cut, "請選擇目的資料夾");
}
function ftpFolderRefresh(path, cut){
	var url = "ftpFolderPopup.do?src="+encodeURIComponent(path)+"&cut="+cut;
	if(document.getElementById("efolder").checked == true)
		url += "&target=2"
	var dialog = dijit.byId("eipDialog");
	dialog.href = url;
	dialog.refresh();
}
function ftpFolderSwitch(type){
	if(type == '2'){
		document.getElementById("ftpFolderList").style.display = "none";
		document.getElementById("eFolderList").style.display = "";
	}else{
		document.getElementById("ftpFolderList").style.display = "";
		document.getElementById("eFolderList").style.display = "none";
	}
}
function ftpFileCopy(dst, cut){
	dojo.xhrPost({
		url: "ftpFileCopy.do",
		form: "folderListForm",
		content: {dst: dst, cut: cut},
		load: function(response, ioArgs){
			if(document.getElementById("div_"+dst) && document.getElementById("div_"+dst).innerHTML.replace(/[\s　]+/g, "") != ""){
				document.getElementById("div_"+dst).innerHTML = "";
				document.getElementById(dst+"Next").click();
			}
			if(cut == '0'){
				alert(response);
			}else{
				var tr = document.getElementById("tr_"+src);
				if(tr)
					tr.parentNode.removeChild(tr);
				ftpList(response);
			}
			eipDialogClose();
		}
	});
}
function ftpFileDel(){
	var path = document.getElementById("ftpMenu").url;
	var name = document.getElementById("ftpMenu").title;
	var msg = "確定要刪除？\n注意！刪除後的檔案將無法救回....";
	if(name == '')
		msg = "確定要刪除？\n注意！資料夾內的檔案將一併刪除....";
	else
		path = path + "/" + name;
	if(confirm(msg)){
		dojo.xhrPost({
			url: "ftpFileDel.do",
			content: {path: path},
			load: function(response, ioArgs){
				//====左窗格資料夾同步====
				var tr = document.getElementById("tr_"+path);
				if(tr)
					tr.parentNode.removeChild(tr);
				//====右窗格Refresh====
				ftpList(response);
			}
		});
	}
}
function ftpFileRenameForm(){
	eipDialogPopup("ftpFileEditForm.do?path="+encodeURIComponent(document.getElementById("ftpMenu").url)+"&name="+encodeURIComponent(document.getElementById("ftpMenu").title), "重新命名");
}
function ftpFileRename(path){
	dojo.xhrPost({
		url: "ftpFileRename.do",
		form: "ftpFileEditForm",
		load: function(response, ioArgs){
			if(response.indexOf("/") == -1)
				alert(response);
			else{
				if(document.getElementById("div_"+path) && document.getElementById("div_"+path).innerHTML.replace(/[\s　]+/g, "") != ""){
					document.getElementById("div_"+path).innerHTML = "";
					document.getElementById(path+"Next").click();
				}
				ftpList(path);
			}
			eipDialogClose();
		}
	});
}