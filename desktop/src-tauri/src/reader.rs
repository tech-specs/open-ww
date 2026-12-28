// SPDX-License-Identifier: MIT
//! A local viewer for a directory of standalone web documents.
//! No network server, native commands or document-specific bindings.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::{
    borrow::Cow,
    collections::BTreeMap,
    fs, io,
    path::Path,
    sync::{Arc, OnceLock},
};
use tauri::{
    utils::assets::{AssetKey, AssetsIter, CspHash},
    Assets, Manager, WebviewWindowBuilder, Wry,
};

type Documents = BTreeMap<String, Vec<u8>>;

fn load_directory(folder: &Path) -> io::Result<Documents> {
    let mut docs = Documents::new();
    for entry in fs::read_dir(folder)? {
        let entry = entry?;
        // Never interpret an incoming URL as a filesystem path.
        if !entry.file_type()?.is_file() {
            continue;
        }
        let path = entry.path();
        match path.extension().and_then(|s| s.to_str()) {
            Some("html" | "js" | "css" | "webmanifest" | "png") => {}
            _ => continue,
        }
        if let Some(name) = entry.file_name().to_str() {
            docs.insert(format!("/{name}"), fs::read(path)?);
        }
    }
    if !docs.contains_key("/index.html") {
        return Err(io::Error::new(io::ErrorKind::NotFound, "Missing index.html"));
    }
    Ok(docs)
}

#[derive(Clone, Default)]
struct Reader(Arc<OnceLock<Documents>>);

impl Assets<Wry> for Reader {
    fn get(&self, key: &AssetKey) -> Option<Cow<'_, [u8]>> {
        let name: &str = key.as_ref();
        self.0.get()?.get(name).map(|v| Cow::Borrowed(v.as_slice()))
    }

    fn iter(&self) -> Box<AssetsIter<'_>> {
        Box::new(self.0.get().into_iter().flatten().map(|(k,v)| {
            (Cow::Borrowed(k.as_str()), Cow::Borrowed(v.as_slice()))
        }))
    }

    fn csp_hashes(&self, _: &AssetKey) -> Box<dyn Iterator<Item = CspHash<'_>> + '_> {
        Box::new(std::iter::empty())
    }
}

fn main() -> tauri::Result<()> {
    let viewer = Reader::default();
    let mut context = tauri::generate_context!();
    drop(context.set_assets(Box::new(viewer.clone())));
    tauri::Builder::default()
        .setup(move |app| {
            let folder = app.path().resource_dir()?.join("study");
            let pages = load_directory(&folder)?;
            viewer.0.set(pages).map_err(|_| io::Error::other("Already loaded"))?;
            let settings = app.config().app.windows.first()
                .ok_or_else(|| io::Error::other("Missing window configuration"))?;
            WebviewWindowBuilder::from_config(app.handle(), settings)?.build()?;
            Ok(())
        })
        .run(context)
}
