import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const Authorization = () => {
  const config = {
    tableName: 'Authorization',
    title: 'Authorization ',
    singularTitle: '',
    codePrefix: 'Authorization',
    codeField: 'AuthorizationCode',
    nameField: 'Authorization',
    placeholder: 'e.g., Manager'
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default Authorization;