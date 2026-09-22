use scraper::{Html, Selector};
use std::fs;

#[test]
fn test_scrape_schedule() {
    let body = fs::read_to_string("web/網路加退選系統2.html").unwrap();
    let document = Html::parse_document(&body);

    let table_selector = Selector::parse("table.fancytable").unwrap();
    if let Some(table) = document.select(&table_selector).next() {
        let tr_selector = Selector::parse("tr").unwrap();
        let td_th_selector = Selector::parse("td, th").unwrap();

        let mut sb = String::new();
        for row in table.select(&tr_selector) {
            let mut row_texts = Vec::new();
            for cell in row.select(&td_th_selector) {
                let mut text = cell.text().collect::<Vec<_>>().join(" ");
                text = text.split_whitespace().collect::<Vec<_>>().join(" ");
                row_texts.push(text.trim().to_string());
            }
            if !row_texts.is_empty() {
                sb.push_str(&row_texts.join(" | "));
                sb.push('\n');
            }
        }
        println!("{}", sb);
    }
}
