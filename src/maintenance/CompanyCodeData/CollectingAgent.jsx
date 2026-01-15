import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const CollectingAgent = () => {
  const config = {
    tableName: 'CollectingAgent',
    title: 'Collecting Agent ',
    singularTitle: '',
    codePrefix: 'CollectingAgent',
    codeField: 'CollectingAgentCode',
    nameField: 'CollectingAgent',
    placeholder: 'e.g., Manager'
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default CollectingAgent;