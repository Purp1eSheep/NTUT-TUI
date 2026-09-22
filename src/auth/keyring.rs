use keyring::Entry;

const SERVICE_NAME: &str = "ntut_tui";
const CURRENT_USER_KEY: &str = "current_user";

pub fn save_credentials(student_id: &str, password: &str) -> Result<(), keyring::Error> {
    let current_user_entry = Entry::new(SERVICE_NAME, CURRENT_USER_KEY)?;
    current_user_entry.set_password(student_id)?;

    let user_entry = Entry::new(SERVICE_NAME, student_id)?;
    user_entry.set_password(password)?;
    Ok(())
}

pub fn get_credentials() -> Result<(String, String), keyring::Error> {
    let current_user_entry = Entry::new(SERVICE_NAME, CURRENT_USER_KEY)?;
    let student_id = current_user_entry.get_password()?;

    let user_entry = Entry::new(SERVICE_NAME, &student_id)?;
    let password = user_entry.get_password()?;

    Ok((student_id, password))
}

pub fn clear_credentials() -> Result<(), keyring::Error> {
    let current_user_entry = Entry::new(SERVICE_NAME, CURRENT_USER_KEY)?;
    if let Ok(student_id) = current_user_entry.get_password() {
        let user_entry = Entry::new(SERVICE_NAME, &student_id)?;
        let _ = user_entry.delete_credential();
        let _ = current_user_entry.delete_credential();
    }
    Ok(())
}
