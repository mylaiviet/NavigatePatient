"""
Eye Lens Education Virtual Agent

This agent provides educational information about eye lens procedures and options.
Designed to answer patient questions about cataracts, lens implants, LASIK, and related topics.

@module virtual_agents.eye_lens_agent
"""

import json
import os
from pathlib import Path
from typing import Dict, Optional, List


class EyeLensAgent:
    """
    Virtual assistant knowledgeable in eye lens business and procedures.
    
    This agent can explain various lens procedures, options, recovery information,
    and answer common patient questions about eye lens treatments.
    
    @class EyeLensAgent
    """
    
    def __init__(self, knowledge_path: Optional[str] = None):
        """
        Initialize the Eye Lens Education Agent.
        
        @param {Optional[str]} knowledge_path - Optional path to lens info JSON file
        @throws {FileNotFoundError} If knowledge file cannot be found
        """
        # Determine knowledge file path
        if knowledge_path is None:
            # Default to data folder relative to this file
            current_dir = Path(__file__).parent
            knowledge_path = current_dir / "data" / "lens_info.json"
        
        # Load lens knowledge base
        if not os.path.exists(knowledge_path):
            raise FileNotFoundError(f"Lens info file not found: {knowledge_path}")
        
        with open(knowledge_path, 'r', encoding='utf-8') as f:
            self.knowledge = json.load(f)
    
    def explain(self, topic: str) -> str:
        """
        Explain a topic related to eye lens procedures.
        
        @param {str} topic - Topic to explain (e.g., "cataract", "multifocal", "recovery")
        @returns {str} Explanation of the topic, or default message if topic not found
        """
        topic_lower = topic.lower().strip()
        
        # Try exact match first
        if topic_lower in self.knowledge:
            return self.knowledge[topic_lower]
        
        # Try partial matches for common variations
        for key in self.knowledge.keys():
            if topic_lower in key or key in topic_lower:
                return self.knowledge[key]
        
        # Default response if topic not found
        return (
            f"I'm sorry, I don't have detailed information about '{topic}' yet. "
            f"Would you like to know about: {', '.join(list(self.knowledge.keys())[:3])}?"
        )
    
    def get_available_topics(self) -> List[str]:
        """
        Get list of available topics in the knowledge base.
        
        @returns {List[str]} List of topic names
        """
        return list(self.knowledge.keys())
    
    def search_topics(self, query: str) -> List[str]:
        """
        Search for topics matching a query string.
        
        @param {str} query - Search query
        @returns {List[str]} List of matching topic names
        """
        query_lower = query.lower()
        matches = []
        
        for topic in self.knowledge.keys():
            if query_lower in topic.lower() or query_lower in self.knowledge[topic].lower():
                matches.append(topic)
        
        return matches


if __name__ == "__main__":
    # Example usage
    agent = EyeLensAgent()
    print(agent.explain("cataract"))
    print(agent.explain("multifocal"))
    print(agent.explain("unknown_topic"))

