import ast
import os
import shutil
import tempfile
import docker
import json
from typing import Dict, List, Any
import pypdf
import subprocess
from flashtext import KeywordProcessor

STANDARD_LIBRARIES = {
    "torch", "tensorflow", "keras", "jax", "numpy", "pandas", "sklearn", 
    "scipy", "matplotlib", "seaborn", "os", "sys", "json", "requests", 
    "transformers", "tqdm"
}

class IntegrityAnalyzer:
    def __init__(self):
        self.docker_client = docker.from_env()
        self.keyword_processor = KeywordProcessor()
        self._load_tortured_phrases()

    def _load_tortured_phrases(self):
        try:
            json_path = os.path.join(os.path.dirname(__file__), "../data/tortured_phrases.json")
            with open(json_path, 'r') as f:
                phrases = json.load(f)
                for phrase in phrases:
                    self.keyword_processor.add_keyword(phrase)
        except Exception as e:
            print(f"Error loading tortured phrases: {e}")

    async def analyze(self, pdf_path: str, repo_url: str) -> Dict[str, Any]:
        report = {
            "score": 100,
            "risk_level": "Low",
            # "details": {}, # Populated below
            "warnings": [],
            "breakdown": {
                "metadata_score": 10, # Max 10
                "code_score": 50, # Max 50 (Includes AST + Requirements)
                "env_score": 40 # Max 40 (Docker build) - adjusted from prompt slightly to sum to 100 logically, but will follow penalties
            }
        }
        
        # We start with 100 and subtract.
        current_score = 100
        
        # 1. Layer A: Metadata & PDF Analysis
        pdf_warnings = self._analyze_pdf(pdf_path)
        if pdf_warnings:
            current_score -= 30
            report["warnings"].extend(pdf_warnings)
        
        # 2. Layer B: Static Code Analysis
        with tempfile.TemporaryDirectory() as temp_dir:
            repo_path = os.path.join(temp_dir, "repo")
            try:
                # Clone Repo
                subprocess.check_call(["git", "clone", repo_url, repo_path])
                
                # Check Requirements
                if not (os.path.exists(os.path.join(repo_path, "requirements.txt")) or 
                        os.path.exists(os.path.join(repo_path, "environment.yml"))):
                    current_score -= 40
                    report["warnings"].append("Missing requirements.txt or environment.yml")
                
                # AST Analysis
                ast_warnings, hardcoded_metrics = self._analyze_codebase(repo_path)
                report["warnings"].extend(ast_warnings)
                if hardcoded_metrics:
                    current_score -= 50
                    report["warnings"].append("CRITICAL: Hardcoded performance metrics detected!")
                
                # 3. Layer C: Environment Feasibility
                # Only attempt if requirements exist
                if os.path.exists(os.path.join(repo_path, "requirements.txt")):
                    build_success = self._test_docker_build(repo_path)
                    if not build_success:
                        current_score -= 20
                        report["warnings"].append("Docker environment build failed")
                else:
                     report["warnings"].append("Skipping Docker build due to missing requirements")

            except subprocess.CalledProcessError:
                report["warnings"].append("Failed to clone GitHub repository")
                current_score -= 10
            except Exception as e:
                 report["warnings"].append(f"Analysis error: {str(e)}")

        # Final Score Clamping
        report["score"] = max(0, current_score)
        
        # Risk Assessment
        if report["score"] >= 80:
            report["risk_level"] = "Low"
        elif report["score"] >= 50:
            report["risk_level"] = "Medium"
        elif report["score"] >= 30:
            report["risk_level"] = "High"
        else:
            report["risk_level"] = "Critical"
            
        return report

    def _analyze_pdf(self, pdf_path: str) -> List[str]:
        warnings = []
        try:
            reader = pypdf.PdfReader(pdf_path)
            full_text = ""
            for page in reader.pages:
                full_text += page.extract_text().lower()
            
            found_keywords = self.keyword_processor.extract_keywords(full_text)
            # Remove duplicates while preserving order or just use set
            found_keywords = list(set(found_keywords))
            
            for phrase in found_keywords:
                warnings.append(f"Detected tortured phrase: '{phrase}'")
                
        except Exception as e:
            warnings.append(f"PDF parsing failed: {str(e)}")
        return warnings

    def _analyze_codebase(self, repo_path: str) -> (List[str], bool):
        warnings = []
        hardcoded_found = False
        
        for root, dirs, files in os.walk(repo_path):
            for file in files:
                if file.endswith(".py"):
                    full_path = os.path.join(root, file)
                    with open(full_path, "r", encoding="utf-8", errors="ignore") as f:
                        try:
                            tree = ast.parse(f.read(), filename=file)
                            
                            # Check Imports
                            for node in ast.walk(tree):
                                if isinstance(node, ast.Import):
                                    for alias in node.names:
                                        self._check_import(alias.name, warnings, file)
                                elif isinstance(node, ast.ImportFrom):
                                    if node.module:
                                        self._check_import(node.module, warnings, file)
                                
                                # Check Heuristic 2: Hardcoding
                                if isinstance(node, ast.Assign):
                                    for target in node.targets:
                                        if isinstance(target, ast.Name) and target.id in ["accuracy", "precision", "f1", "f1_score", "recall"]:
                                            if isinstance(node.value, ast.Constant) and isinstance(node.value.value, (int, float)):
                                                 warnings.append(f"Suspicious hardcoded metric '{target.id}' in {file}")
                                                 hardcoded_found = True
                        except SyntaxError:
                             pass # Ignore syntax errors in repo files
        return warnings, hardcoded_found

    def _check_import(self, module_name: str, warnings: List[str], filename: str):
        base_module = module_name.split('.')[0]
        if base_module not in STANDARD_LIBRARIES and not base_module.startswith("."):
             # This is a bit noisy, maybe relax or only flag really weird ones?
             # For MVP, we'll keep it but maybe not penalize score heavily for it in the main logic loop yet, just warn.
             pass 

    def _test_docker_build(self, repo_path: str) -> bool:
        # Create a simple Dockerfile if one doesn't exist, or use existing one?
        # Prompt says "Create a dynamic Dockerfile based on the repo's requirements."
        
        dockerfile_content = """
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
"""
        dockerfile_path = os.path.join(repo_path, "Dockerfile")
        if not os.path.exists(dockerfile_path):
            with open(dockerfile_path, "w") as f:
                f.write(dockerfile_content)
        
        try:
            # We just try to build it.
            self.docker_client.images.build(path=repo_path, rm=True, tag="rive_sandbox_test")
            return True
        except docker.errors.BuildError:
            return False
        except Exception:
            return False
