import download from 'downloadjs';

export const saveProject = (features, meta) => {
    const projectData = {
        type: "FeatureCollection",
        meta: {
            ...meta,
            version: "1.0.0",
            created: new Date().toISOString()
        },
        features: features
    };

    const jsonString = JSON.stringify(projectData, null, 2);
    const filename = `${meta.title || 'untitled-map'}.json`;

    download(jsonString, filename, "application/json");
};

export const loadProject = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target.result);

                // Basic validation
                if (!json.type || json.type !== 'FeatureCollection') {
                    throw new Error('Invalid GeoJSON file');
                }

                resolve({
                    features: json.features || [],
                    meta: json.meta || {}
                });
            } catch (err) {
                reject(err);
            }
        };

        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsText(file);
    });
};
