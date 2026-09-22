function profileMainEdit() {
	dojoAjaxHref("profileMain.do?edit=true");
}

function dropHandler(evt) {
	evt.preventDefault();
	if (!isPhoto(evt.dataTransfer.files[0])) return;
	const input = document.querySelector('input[type="file"]');
	input.files = evt.dataTransfer.files;
	setPreview(evt.dataTransfer.files[0]);
}

function setPreview(selectedFile) {
	if (!selectedFile || !isPhoto(selectedFile)) return;
	const uploadText = document.querySelector('.uploadText');
	const thumbnail = document.querySelector('.id-thumbnail');
	const reader = new FileReader();
	reader.onload = function (event) {
		thumbnail.src = event.target.result;
		thumbnail.style.display = 'block';
	};
	reader.readAsDataURL(selectedFile);
}

function isPhoto(selectedFile) {
	const lastIndex = selectedFile.name.lastIndexOf(".");
	const fileType = selectedFile.name.substring(lastIndex + 1).toLowerCase();
	if (fileType === 'jpg' || fileType === 'jpeg' || fileType === 'png') {
		return true;
	} else {
		alert("僅接受 JPG、PNG 檔案格式");
		return false;
	}
}

async function createFile(url) {
	let response = await fetch(url);
	let data = await response.blob();
	let metadata = {type: 'image/jpeg'};
	return new File([data], "test.jpg", metadata);
}

//=====點選「個人資料」存檔==========
function profileModify() {
	var pass = true;
	var re = /^[^\s]+@[^\s]+\.[^\s]+$/;
	if (document.getElementById("mail") && document.getElementById("mail").type == "text") {
		var email = document.getElementById("mail").value;
		if (email.replace(/[\s　]+/g, "") != "" && re.test(email)) {

		} else {
			pass = false;
			alert("電子郵件格式不正確或空白。");
		}
	} else if (document.getElementById("svmail2") && document.getElementById("svmail2").type == "text") {
		var email = document.getElementById("svmail2").value;
		if (email.replace(/[\s　]+/g, "") != "" && re.test(email)) {

		} else {
			pass = false;
			alert("備用信箱格式不正確或空白。");
		}
	}
	if (pass) {
		if (document.getElementById("btnProfileSave")) {
			document.getElementById("btnProfileSave").disabled = true;
			document.getElementById("btnProfileSave").innerHTML = "儲存中...";
		}
		dojo.xhrPost({
			url: "profileModify.do",
			form: "profileForm",
			load: function (response, ioArgs) {
				notyf.open({
					type: 'info',
					message: response,
				});
				profileMain();
			},
			error: function (error, ioArgs) {
				if (document.getElementById("btnProfileSave")) {
					document.getElementById("btnProfileSave").disabled = false;
					document.getElementById("btnProfileSave").innerHTML = "儲存";
				}
			}
		});
	}
}

function photoUpload(quota, photo) {
	const eipSelectFileUploadMgs = (document.getElementById("eipSelectFileUploadMgs") == null) ? "請選擇檔案上傳。" : document.getElementById("eipSelectFileUploadMgs").value;
	const fileName = document.getElementById("filename");
	if (fileName.value === "") {
		const selected = document.querySelector('.thumbnail-container.selected')
		if (selected === null) {
			alert(eipSelectFileUploadMgs);
		} else {
			doUpload(quota, photo);
		}
	} else {
		const lastIndex = fileName.value.lastIndexOf(".");
		const fileType = fileName.value.substring(lastIndex + 1).toLowerCase();
		if (fileType === 'jpg' || fileType === 'jpeg' || fileType === 'png') {
			doUpload(quota, photo);
		} else {
			alert("僅接受 JPG、PNG 檔案格式");
		}
	}
}

function doUpload(quota, photo) {
	$('#modalPhoto').modal('hide');
	dojo.io.iframe.send({
		form: "uploadForm",
		url: "photoUpload.do?uploadQuota=" + quota + "&ldapPhoto=" + photo,
		handleAs: "html",
		handle: function (response, ioArgs) {

		},
	});
}