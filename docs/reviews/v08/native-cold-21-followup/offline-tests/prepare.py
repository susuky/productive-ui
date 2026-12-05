import os, pathlib, shutil
repo = pathlib.Path(os.environ["GITHUB_WORKSPACE"])
review = repo / "docs/reviews/v08/native-cold-21-followup"
candidate = repo / "docs/studies/plain-brief-native/refinement-1"
project = pathlib.Path(os.environ["RUNNER_TEMP"]) / "followup21-project"
project.mkdir(parents=True, exist_ok=True)
shutil.copytree(candidate / "project/Afterlight.xcodeproj", project / "Afterlight.xcodeproj")
pbx = project / "Afterlight.xcodeproj/project.pbxproj"
text = pbx.read_text()
text = text.replace("../source/AfterlightApp.swift", str(candidate / "source/AfterlightApp.swift"))
text = text.replace("../tests/AfterlightUITests.swift", str(review / "offline-tests/Followup21OfflineUITests.swift"))
pbx.write_text(text)
print(project / "Afterlight.xcodeproj")
